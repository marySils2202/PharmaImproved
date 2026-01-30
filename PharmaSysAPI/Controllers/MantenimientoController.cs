using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using System;
using System.IO;
using System.Linq;
using System.Threading.Tasks;

namespace PharmaSysAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class MantenimientoController : ControllerBase
    {
        private readonly IConfiguration _configuration;

        public MantenimientoController(IConfiguration config)
        {
            _configuration = config;
        }

        [HttpPost("backup-database")]
        public IActionResult BackupDatabase()
        {
            string connectionString = _configuration.GetConnectionString("CadenaSQL");

            string backupFolder = @"C:\SQLServerBackUps";
            string timestamp = DateTime.Now.ToString("yyyyMMddHHmmss");
            string backupFile = Path.Combine(backupFolder, $"Backup_{timestamp}.bak");

            try
            {
                using (var connection = new SqlConnection(connectionString))
                {
                    connection.Open();
                    var command = new SqlCommand($"BACKUP DATABASE [FarmaciaBUENA_SALUD] TO DISK='{backupFile}'", connection);
                    command.ExecuteNonQuery();
                }

                return Ok($"Respaldo realizado con éxito: {backupFile}");
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Error al realizar el respaldo: {ex.Message}");
            }
        }

        [HttpPost("restore-database")]
        public async Task<IActionResult> RestoreDatabase()
        {
            try
            {
                string backupDirectory = @"C:\SQLServerBackUps";
                if (!Directory.Exists(backupDirectory))
                {
                    return BadRequest("La carpeta de backups no existe.");
                }

                var latestBackup = System.IO.Directory.GetFiles(backupDirectory, "*.bak")
                                                        .OrderByDescending(System.IO.File.GetCreationTime)
                                                        .FirstOrDefault();











                if (latestBackup == null)
                {
                    return BadRequest("No se encontraron backups en la carpeta.");
                }

                string connectionString = "Server=LENOVO\\DEVELOPERSERVER; Initial Catalog=master; Integrated Security=True";

                using (SqlConnection connection = new SqlConnection(connectionString))
                {
                    await connection.OpenAsync();

                 
                    string killConnectionsCommand = @"
                        DECLARE @kill NVARCHAR(MAX) = '';
                        SELECT @kill += 'KILL ' + CAST(session_id AS NVARCHAR) + '; '
                        FROM sys.dm_exec_sessions
                        WHERE database_id = DB_ID('FarmaciaBUENA_SALUD');
                        EXEC(@kill);
                    ";

                    using (SqlCommand killCommand = new SqlCommand(killConnectionsCommand, connection))
                    {
                        await killCommand.ExecuteNonQueryAsync();
                    }

                   
                    string restoreCommand = $@"
                        RESTORE DATABASE FarmaciaBUENA_SALUD
                        FROM DISK = '{latestBackup}'
                        WITH REPLACE;
                    ";

                    using (SqlCommand command = new SqlCommand(restoreCommand, connection))
                    {
                        await command.ExecuteNonQueryAsync();
                    }

                    // Cambiar a modo multiusuario
                    string setMultiUserCommand = @"
                        ALTER DATABASE FarmaciaBUENA_SALUD SET MULTI_USER;
                    ";

                    using (SqlCommand multiUserCommand = new SqlCommand(setMultiUserCommand, connection))
                    {
                        await multiUserCommand.ExecuteNonQueryAsync();
                    }
                }

                return Ok($"Base de datos restaurada desde el archivo: {latestBackup}");
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Error al restaurar la base de datos: {ex.Message}");
            }
        }
    }
}
