using Microsoft.AspNetCore.Mvc;
using SerienStreamAPI.Client;
using SerienStreamAPI.Enums;
using SerienStreamAPI.Models;
using System.Globalization;

namespace StreamingAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SeriesController : ControllerBase
{
    private readonly SerienStreamClient _client;
    private readonly DownloadClient _downloadClient;
    private readonly ILogger<SeriesController> _logger;

    public SeriesController(
        SerienStreamClient client,
        DownloadClient downloadClient,
        ILogger<SeriesController> logger)
    {
        _client = client;
        _downloadClient = downloadClient;
        _logger = logger;
    }

    [HttpGet("search")]
    public async Task<ActionResult<Series>> GetSeries([FromQuery] string title)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(title))
                return BadRequest("Title is required");

            var series = await _client.GetSeriesAsync(title);
            return Ok(series);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting series: {title}", title);
            return NotFound(new { error = "Series not found", message = ex.Message });
        }
    }

    [HttpGet("{title}/episodes")]
    public async Task<ActionResult<Media[]>> GetEpisodes(string title, [FromQuery] int season = 1)
    {
        try
        {
            var episodes = await _client.GetEpisodesAsync(title, season);
            return Ok(episodes);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting episodes: {title}, season {season}", title, season);
            return NotFound(new { error = "Episodes not found", message = ex.Message });
        }
    }

    [HttpGet("{title}/movies")]
    public async Task<ActionResult<Media[]>> GetMovies(string title)
    {
        try
        {
            var movies = await _client.GetMoviesAsync(title);
            return Ok(movies);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting movies: {title}", title);
            return NotFound(new { error = "Movies not found", message = ex.Message });
        }
    }

    [HttpGet("{title}/episodes/{season}/{episode}/stream")]
    public async Task<ActionResult<object>> GetEpisodeStreamUrl(
        string title,
        int season,
        int episode,
        [FromQuery] string? preferredHoster = null,
        [FromQuery] string? preferredLanguage = null)
    {
        try
        {
            var videoDetails = await _client.GetEpisodeVideoInfoAsync(title, episode, season);
            
            if (videoDetails.Streams.Length == 0)
                return NotFound(new { error = "No streams available" });

            // Select best stream
            VideoStream? selectedStream = null;

            if (!string.IsNullOrEmpty(preferredHoster) && Enum.TryParse<Hoster>(preferredHoster, true, out var hoster))
            {
                selectedStream = videoDetails.Streams.FirstOrDefault(s => s.Hoster == hoster);
            }

            selectedStream ??= videoDetails.Streams.FirstOrDefault();

            if (selectedStream == null)
                return NotFound(new { error = "No suitable stream found" });

            // Extract actual stream URL
            string streamUrl;
            try
            {
                streamUrl = selectedStream.Hoster switch
                {
                    Hoster.VOE => await _downloadClient.GetVoeStreamUrlAsync(selectedStream.VideoUrl),
                    Hoster.Streamtape => await _downloadClient.GetStreamtapeStreamUrlAsync(selectedStream.VideoUrl),
                    Hoster.Doodstream => await _downloadClient.GetDoodstreamStreamUrlAsync(selectedStream.VideoUrl),
                    Hoster.Vidoza => await _downloadClient.GetVidozaStreamUrlAsync(selectedStream.VideoUrl),
                    _ => throw new NotSupportedException($"Hoster {selectedStream.Hoster} is not supported")
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error extracting stream URL for hoster: {hoster}", selectedStream.Hoster);
                return StatusCode(500, new { error = "Failed to extract stream URL", message = ex.Message });
            }

            return Ok(new
            {
                streamUrl,
                hoster = selectedStream.Hoster.ToString(),
                language = new
                {
                    audio = selectedStream.Language.Audio.ToString(),
                    subtitle = selectedStream.Language.Subtitle?.ToString()
                },
                episode = new
                {
                    number = videoDetails.Number,
                    title = videoDetails.Title,
                    originalTitle = videoDetails.OriginalTitle,
                    description = videoDetails.Description
                }
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting episode stream: {title}, season {season}, episode {episode}", title, season, episode);
            return NotFound(new { error = "Episode not found", message = ex.Message });
        }
    }

    [HttpGet("{title}/movies/{movieNumber}/stream")]
    public async Task<ActionResult<object>> GetMovieStreamUrl(
        string title,
        int movieNumber,
        [FromQuery] string? preferredHoster = null)
    {
        try
        {
            var videoDetails = await _client.GetMovieVideoInfoAsync(title, movieNumber);
            
            if (videoDetails.Streams.Length == 0)
                return NotFound(new { error = "No streams available" });

            // Select best stream
            VideoStream? selectedStream = null;

            if (!string.IsNullOrEmpty(preferredHoster) && Enum.TryParse<Hoster>(preferredHoster, true, out var hoster))
            {
                selectedStream = videoDetails.Streams.FirstOrDefault(s => s.Hoster == hoster);
            }

            selectedStream ??= videoDetails.Streams.FirstOrDefault();

            if (selectedStream == null)
                return NotFound(new { error = "No suitable stream found" });

            // Extract actual stream URL
            string streamUrl;
            try
            {
                streamUrl = selectedStream.Hoster switch
                {
                    Hoster.VOE => await _downloadClient.GetVoeStreamUrlAsync(selectedStream.VideoUrl),
                    Hoster.Streamtape => await _downloadClient.GetStreamtapeStreamUrlAsync(selectedStream.VideoUrl),
                    Hoster.Doodstream => await _downloadClient.GetDoodstreamStreamUrlAsync(selectedStream.VideoUrl),
                    Hoster.Vidoza => await _downloadClient.GetVidozaStreamUrlAsync(selectedStream.VideoUrl),
                    _ => throw new NotSupportedException($"Hoster {selectedStream.Hoster} is not supported")
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error extracting stream URL for hoster: {hoster}", selectedStream.Hoster);
                return StatusCode(500, new { error = "Failed to extract stream URL", message = ex.Message });
            }

            return Ok(new
            {
                streamUrl,
                hoster = selectedStream.Hoster.ToString(),
                language = new
                {
                    audio = selectedStream.Language.Audio.ToString(),
                    subtitle = selectedStream.Language.Subtitle?.ToString()
                },
                movie = new
                {
                    number = videoDetails.Number,
                    title = videoDetails.Title,
                    originalTitle = videoDetails.OriginalTitle,
                    description = videoDetails.Description
                }
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting movie stream: {title}, movie {movieNumber}", title, movieNumber);
            return NotFound(new { error = "Movie not found", message = ex.Message });
        }
    }

    [HttpGet("browse")]
    public Task<ActionResult<object>> Browse([FromQuery] int page = 1)
    {
        try
        {
            // Scrape the browse page to get popular series
            // This is a placeholder - you might need to implement actual scraping
            // For now, return some popular series titles that users can search for
            var popularSeries = new[]
            {
                new { title = "Breaking Bad", year = 2008 },
                new { title = "Game of Thrones", year = 2011 },
                new { title = "The Walking Dead", year = 2010 },
                new { title = "Stranger Things", year = 2016 },
                new { title = "Dexter", year = 2006 },
                new { title = "House of Cards", year = 2013 },
                new { title = "The Crown", year = 2016 },
                new { title = "Westworld", year = 2016 },
                new { title = "True Detective", year = 2014 },
                new { title = "Better Call Saul", year = 2015 },
                new { title = "House M.D.", year = 2004 },
                new { title = "The Office", year = 2005 },
                new { title = "Friends", year = 1994 },
                new { title = "How I Met Your Mother", year = 2005 },
                new { title = "The Big Bang Theory", year = 2007 },
                new { title = "Lost", year = 2004 },
                new { title = "Prison Break", year = 2005 },
                new { title = "24", year = 2001 },
                new { title = "Homeland", year = 2011 },
                new { title = "Sherlock", year = 2010 },
                new { title = "The Mentalist", year = 2008 },
                new { title = "Suits", year = 2011 },
                new { title = "Arrow", year = 2012 },
                new { title = "The Flash", year = 2014 },
                new { title = "Supernatural", year = 2005 },
                new { title = "Doctor Who", year = 2005 },
                new { title = "The Witcher", year = 2019 },
                new { title = "The Boys", year = 2019 },
                new { title = "Chernobyl", year = 2019 },
                new { title = "Black Mirror", year = 2011 },
                new { title = "Solo Leveling", year = 2024 },
                new { title = "Kaoru und Rin", year = 2024 },
                new { title = "One Piece", year = 1999 },
                new { title = "Naruto", year = 2002 },
                new { title = "Attack on Titan", year = 2013 },
                new { title = "Death Note", year = 2006 },
                new { title = "Demon Slayer", year = 2019 },
                new { title = "Dragon Ball", year = 1986 },
                new { title = "Fullmetal Alchemist", year = 2003 },
                new { title = "Hunter x Hunter", year = 2011 },
                new { title = "My Hero Academia", year = 2016 },
                new { title = "Jujutsu Kaisen", year = 2020 },
                new { title = "Chainsaw Man", year = 2022 },
                new { title = "Spy x Family", year = 2022 },
                new { title = "Tokyo Ghoul", year = 2014 }
            };

            return Task.FromResult<ActionResult<object>>(Ok(new
            {
                series = popularSeries,
                page,
                totalPages = 1
            }));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error browsing series");
            return Task.FromResult<ActionResult<object>>(StatusCode(500, new { error = "Failed to browse series", message = ex.Message }));
        }
    }

    [HttpGet("suggestions")]
    public Task<ActionResult<object>> GetSuggestions([FromQuery] string query)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(query))
            {
                return Task.FromResult<ActionResult<object>>(Ok(new { suggestions = Array.Empty<object>() }));
            }

            var popularSeries = new[]
            {
                new { title = "Breaking Bad", year = 2008 },
                new { title = "Game of Thrones", year = 2011 },
                new { title = "The Walking Dead", year = 2010 },
                new { title = "Stranger Things", year = 2016 },
                new { title = "Dexter", year = 2006 },
                new { title = "House of Cards", year = 2013 },
                new { title = "The Crown", year = 2016 },
                new { title = "Westworld", year = 2016 },
                new { title = "True Detective", year = 2014 },
                new { title = "Better Call Saul", year = 2015 },
                new { title = "House M.D.", year = 2004 },
                new { title = "The Office", year = 2005 },
                new { title = "Friends", year = 1994 },
                new { title = "How I Met Your Mother", year = 2005 },
                new { title = "The Big Bang Theory", year = 2007 },
                new { title = "Lost", year = 2004 },
                new { title = "Prison Break", year = 2005 },
                new { title = "24", year = 2001 },
                new { title = "Homeland", year = 2011 },
                new { title = "Sherlock", year = 2010 },
                new { title = "The Mentalist", year = 2008 },
                new { title = "Suits", year = 2011 },
                new { title = "Arrow", year = 2012 },
                new { title = "The Flash", year = 2014 },
                new { title = "Supernatural", year = 2005 },
                new { title = "Doctor Who", year = 2005 },
                new { title = "The Witcher", year = 2019 },
                new { title = "The Boys", year = 2019 },
                new { title = "Chernobyl", year = 2019 },
                new { title = "Black Mirror", year = 2011 },
                new { title = "Solo Leveling", year = 2024 },
                new { title = "Kaoru und Rin", year = 2024 },
                new { title = "One Piece", year = 1999 },
                new { title = "Naruto", year = 2002 },
                new { title = "Attack on Titan", year = 2013 },
                new { title = "Death Note", year = 2006 },
                new { title = "Demon Slayer", year = 2019 },
                new { title = "Dragon Ball", year = 1986 },
                new { title = "Fullmetal Alchemist", year = 2003 },
                new { title = "Hunter x Hunter", year = 2011 },
                new { title = "My Hero Academia", year = 2016 },
                new { title = "Jujutsu Kaisen", year = 2020 },
                new { title = "Chainsaw Man", year = 2022 },
                new { title = "Spy x Family", year = 2022 },
                new { title = "Tokyo Ghoul", year = 2014 }
            };

            var queryLower = query.ToLowerInvariant().Trim();
            var queryWords = queryLower.Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries);
            
            var suggestions = popularSeries
                .Select(s => new 
                { 
                    series = s,
                    score = CalculateMatchScore(s.title.ToLowerInvariant(), queryLower, queryWords)
                })
                .Where(x => x.score > 0)
                .OrderByDescending(x => x.score)
                .Take(10)
                .Select(x => new { title = x.series.title, year = x.series.year })
                .ToArray();

            return Task.FromResult<ActionResult<object>>(Ok(new { suggestions }));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting suggestions");
            return Task.FromResult<ActionResult<object>>(StatusCode(500, new { error = "Failed to get suggestions", message = ex.Message }));
        }
    }

    private static int CalculateMatchScore(string seriesTitle, string query, string[] queryWords)
    {
        var seriesLower = seriesTitle.ToLowerInvariant();
        int score = 0;

        // Exact match gets highest score
        if (seriesLower == query)
            return 1000;

        // Starts with query gets high score
        if (seriesLower.StartsWith(query))
            score += 100;

        // Contains full query gets medium score
        if (seriesLower.Contains(query))
            score += 50;

        // Word-based matching - check if each query word appears in the title
        int matchingWords = 0;
        foreach (var word in queryWords)
        {
            if (seriesLower.Contains(word))
            {
                matchingWords++;
                // Word at start of title word gets bonus
                if (seriesLower.Contains($" {word}") || seriesLower.StartsWith(word))
                    score += 20;
                else
                    score += 10;
            }
        }

        // All words match gets bonus
        if (matchingWords == queryWords.Length && queryWords.Length > 1)
            score += 30;

        // Similarity based on common characters/substring
        int commonChars = 0;
        foreach (var queryWord in queryWords)
        {
            foreach (var titleWord in seriesLower.Split(' '))
            {
                // Check if query word is contained in title word or vice versa
                if (titleWord.Contains(queryWord) || queryWord.Contains(titleWord))
                {
                    commonChars += Math.Min(queryWord.Length, titleWord.Length);
                }
            }
        }
        score += commonChars;

        return score;
    }
}

