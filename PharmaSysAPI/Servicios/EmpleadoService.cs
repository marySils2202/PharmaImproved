using System.Data.SqlClient;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;
using PharmaSysAPI.Models;

namespace PharmaSysAPI.Services
{
    public class EmpleadoService
    {
        private readonly string _connectionString;

        public EmpleadoService(IConfiguration config)
        {
            _connectionString = config.GetConnectionString("CadenaSQL");
        }

        public async Task<Empleado> ObtenerEmpleadoPorEmail(string email)
        {
            Empleado empleado = null;

            using (var connection = new SqlConnection(_connectionString))
            {
                var query = "SELECT IdEmpleado, NombreEmpleado, CédulaEmpleado, TeléfonoEmpleado, Email, DirecciónEmpleado, Género, Usuario, Contraseña, IdCargo" +
                    " FROM Empleados WHERE Email = @Email and Eliminado = 0";
                var command = new SqlCommand(query, connection);
                command.Parameters.AddWithValue("@Email", email);

                connection.Open();
                var reader = await command.ExecuteReaderAsync();

                if (reader.Read())
                {
                    empleado = new Empleado
                    {
                        IdEmpleado = reader.GetInt32(reader.GetOrdinal("IdEmpleado")),
                        NombreEmpleado = reader.GetString(reader.GetOrdinal("NombreEmpleado")),
                        CédulaEmpleado = reader.GetString(reader.GetOrdinal("CédulaEmpleado")),
                        TeléfonoEmpleado = reader.GetInt32(reader.GetOrdinal("TeléfonoEmpleado")),
                        Email = reader.GetString(reader.GetOrdinal("Email")),
                        DirecciónEmpleado = reader.GetString(reader.GetOrdinal("DirecciónEmpleado")),
                        Genero = reader.GetString(reader.GetOrdinal("Género")),
                        Usuario = reader.GetString(reader.GetOrdinal("Usuario")),
                        Contraseña = reader.GetString(reader.GetOrdinal("Contraseña")),
                        IdCargo = reader.GetInt32(reader.GetOrdinal("IdCargo"))
                    };
                }
            }

            return empleado;
        }

        public async Task<string> GenerarContraseña(int longitud = 8)
        {
            const string caracteres = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
            var random = new Random();
            var contraseña = new char[longitud];

            for (int i = 0; i < longitud; i++)
            {
                contraseña[i] = caracteres[random.Next(caracteres.Length)];
            }

            return new string(contraseña);
        }

        public async Task ActualizarContraseña(int idEmpleado, string nuevaContraseña)
        {
            var contraseñaEncriptada = HashPassword(nuevaContraseña);

            using (var connection = new SqlConnection(_connectionString))
            {
                var query = "UPDATE Empleados SET Contraseña = @Contraseña WHERE IdEmpleado = @IdEmpleado";
                var command = new SqlCommand(query, connection);
                command.Parameters.AddWithValue("@Contraseña", contraseñaEncriptada);
                command.Parameters.AddWithValue("@IdEmpleado", idEmpleado);

                connection.Open();
                await command.ExecuteNonQueryAsync();
            }
        }

        private string HashPassword(string password)
        {
            if (string.IsNullOrEmpty(password))
            {
                throw new ArgumentNullException(nameof(password), "La contraseña no puede ser nula o vacía");
            }

            using (MD5 md5Hash = MD5.Create())
            {
                byte[] bytes = md5Hash.ComputeHash(Encoding.UTF8.GetBytes(password));
                StringBuilder builder = new StringBuilder();
                for (int i = 0; i < bytes.Length; i++)
                {
                    builder.Append(bytes[i].ToString("x2"));
                }
                return builder.ToString();
            }
        }
    }
}