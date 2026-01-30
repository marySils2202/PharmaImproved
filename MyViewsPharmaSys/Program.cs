using PharmaSysAPI.Servicios;
using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);
var misReglasCors = "ReglasCors";
builder.Services.AddSingleton<ServiDB>();
builder.Services.AddCors(option => option.AddPolicy(name: misReglasCors,
    builder =>
    {
        builder.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod();
    }
    ));
builder.Services.AddCors(option => option.AddPolicy(name: misReglasCors,
    builder =>
    {
        builder.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod();
    }
));

builder.Services.AddRazorPages();

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
        options.JsonSerializerOptions.WriteIndented = true;
    });

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Error");
}

app.UseCors(misReglasCors);
app.UseStaticFiles();

app.UseRouting();


app.UseAuthorization();


app.MapGet("/", context =>
{
    context.Response.Redirect("/login.html"); 
    return Task.CompletedTask;
});

app.MapRazorPages();

app.Run();
