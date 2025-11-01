using SerienStreamAPI.Client;

var builder = WebApplication.CreateBuilder(args);

// Add services
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Add CORS
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
    ?? new[] { "http://localhost:3000", "http://localhost:5173" };

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
    {
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

// Register SerienStream clients
var hostUrl = builder.Configuration["SerienStream:HostUrl"] ?? "https://s.to/";
var site = builder.Configuration["SerienStream:Site"] ?? "serie";
var ignoreCertificate = builder.Configuration.GetValue<bool>("SerienStream:IgnoreCertificateValidation", false);

builder.Services.AddSingleton(serviceProvider => new SerienStreamClient(
    hostUrl: hostUrl,
    site: site,
    ignoreCerficiateValidation: ignoreCertificate,
    logger: serviceProvider.GetService<ILogger<SerienStreamClient>>()));

builder.Services.AddSingleton(serviceProvider => new DownloadClient(
    ffmpegLocation: "ffmpeg", // FFmpeg location (optional for streaming URLs)
    ignoreCerficiateValidation: ignoreCertificate,
    logger: serviceProvider.GetService<ILogger<DownloadClient>>()));

var app = builder.Build();

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowReactApp");
app.UseAuthorization();
app.MapControllers();

app.Run();

