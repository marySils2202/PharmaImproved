using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;
using PharmaSysAPI.Models;
using System.Collections.Generic;
using System.Collections;
using Microsoft.AspNetCore.Cors;
using System.Security.Cryptography;
using System.Text;
using System.Net.Mail;
using System.Net;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace PharmaSysAPI.Controllers
{
    [EnableCors("ReglasCors")]
    [Route("api/[controller]")]
    [ApiController]
    public class EmployeesController : ControllerBase
    {
        private readonly string cadenaSQL;

        public EmployeesController(IConfiguration config)
        {
            cadenaSQL = config.GetConnectionString("CadenaSQL");
        }

        [HttpGet]
        [Route("Lista")]
        public IActionResult Lista()
        {
            List<Empleado> empleados = new List<Empleado>();

            try
            {
                using (var connection = new SqlConnection(cadenaSQL))
                {
                    connection.Open();
                    using (var cmd = new SqlCommand("sp_lista_Empleados", connection))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;

                        using (var reader = cmd.ExecuteReader())
                        {
                            while (reader.Read())
                            {
                                empleados.Add(new Empleado()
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
                                    IdCargo = reader.GetInt32(reader.GetOrdinal("IdCargo")),
                                });
                            }
                        }
                    }
                }
                return Ok(new { mensaje = "OK", response = empleados });
            }
            catch (Exception error)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new { mensaje = $"Error: {error.Message}", response = (object)null });
            }
        }

        [HttpGet]
        [Route("Obtener/{idEmpleado:int}")]
        public IActionResult Obtener(int idEmpleado)
        {
            Empleado empleado = null;

            try
            {
                using (var connection = new SqlConnection(cadenaSQL))
                {
                    connection.Open();
                    using (var cmd = new SqlCommand("sp_obtener_Empleado", connection))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;
                        cmd.Parameters.AddWithValue("@IdEmpleado", idEmpleado);

                        using (var reader = cmd.ExecuteReader())
                        {
                            if (reader.Read())
                            {
                                empleado = new Empleado()
                                {
                                    IdEmpleado = reader.GetInt32(reader.GetOrdinal("IdEmpleado")),
                                    NombreEmpleado = reader.GetString(reader.GetOrdinal("NombreEmpleado")),
                                    CédulaEmpleado = reader.GetString(reader.GetOrdinal("CédulaEmpleado")),
                                    TeléfonoEmpleado = reader.GetInt32(reader.GetOrdinal("TeléfonoEmpleado")),
                                    Email = reader.GetString(reader.GetOrdinal("Email")),
                                    DirecciónEmpleado = reader.GetString(reader.GetOrdinal("DirecciónEmpleado")),
                                    Genero = reader.GetString(reader.GetOrdinal("Genero")),
                                    Usuario = reader.GetString(reader.GetOrdinal("Usuario")),
                                    IdCargo = reader.GetInt32(reader.GetOrdinal("IdCargo")),
                                };
                            }
                        }
                    }
                }

                if (empleado != null)
                    return Ok(new { mensaje = "OK", response = empleado });
                else
                    return NotFound(new { mensaje = "Empleado no encontrado", response = (object)null });
            }
            catch (Exception error)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new { mensaje = $"Error: {error.Message}", response = (object)null });
            }
        }

        [HttpGet]
        [Route("Obtener/{nombreEmpleado}")]
        public IActionResult Obtener(string nombreEmpleado)
        {
            List<Empleado> empleados = new List<Empleado>();

            try
            {
                using (var connection = new SqlConnection(cadenaSQL))
                {
                    connection.Open();

                    string query = "SELECT IdEmpleado, NombreEmpleado, CédulaEmpleado, TeléfonoEmpleado, DirecciónEmpleado, Email, Género, Usuario, IdCargo " +
                                   "FROM Empleados WHERE NombreEmpleado LIKE '%' + @nombreEmpleado + '%' AND Eliminado = 0";

                    using (var cmd = new SqlCommand(query, connection))
                    {
                        cmd.Parameters.AddWithValue("@nombreEmpleado", nombreEmpleado);

                        using (var reader = cmd.ExecuteReader())
                        {
                            while (reader.Read())
                            {
                                empleados.Add(new Empleado()
                                {
                                    IdEmpleado = reader.GetInt32(reader.GetOrdinal("IdEmpleado")),
                                    NombreEmpleado = reader.GetString(reader.GetOrdinal("NombreEmpleado")),
                                    CédulaEmpleado = reader.GetString(reader.GetOrdinal("CédulaEmpleado")),
                                    TeléfonoEmpleado = reader.GetInt32(reader.GetOrdinal("TeléfonoEmpleado")),
                                    DirecciónEmpleado = reader.GetString(reader.GetOrdinal("DirecciónEmpleado")),
                                    Email = reader.GetString(reader.GetOrdinal("Email")),
                                    Genero = reader.GetString(reader.GetOrdinal("Género")),
                                    Usuario = reader.GetString(reader.GetOrdinal("Usuario")),
                                    IdCargo = reader.GetInt32(reader.GetOrdinal("IdCargo"))
                                });
                            }
                        }
                    }
                }

                if (empleados.Count > 0)
                    return Ok(new { mensaje = "OK", response = empleados });
                else
                    return NotFound(new { mensaje = "Empleados no encontrados", response = (object)null });
            }
            catch (Exception error)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new { mensaje = $"Error: {error.Message}", response = (object)null });
            }
        }

        public class Seguridad
        {
            public static string Encriptar(string value)
            {
                using (MD5 md5 = MD5.Create())
                {
                    byte[] datos = md5.ComputeHash(Encoding.UTF8.GetBytes(value));
                    StringBuilder builder = new StringBuilder();
                    foreach (byte b in datos)
                    {
                        builder.Append(b.ToString("x2"));
                    }
                    return builder.ToString();
                }
            }
        }

        [HttpPost]
        [Route("Guardar")]
        public IActionResult Guardar([FromBody] Empleado objeto)
        {
            if (string.IsNullOrWhiteSpace(objeto.Contraseña))
                return BadRequest(new { mensaje = "La contraseña no puede estar vacía" });

            objeto.Contraseña = Seguridad.Encriptar(objeto.Contraseña);

            try
            {
                using (var connection = new SqlConnection(cadenaSQL))
                {
                    connection.Open();
                    using (var cmd = new SqlCommand("sp_guardar_Empleados", connection))
                    {
                        cmd.Parameters.AddWithValue("nombre", objeto.NombreEmpleado);
                        cmd.Parameters.AddWithValue("cedula", objeto.CédulaEmpleado);
                        cmd.Parameters.AddWithValue("telefono", objeto.TeléfonoEmpleado);
                        cmd.Parameters.AddWithValue("email", objeto.Email);
                        cmd.Parameters.AddWithValue("direccion", objeto.DirecciónEmpleado);
                        cmd.Parameters.AddWithValue("genero", objeto.Genero);
                        cmd.Parameters.AddWithValue("usuario", objeto.Usuario);
                        cmd.Parameters.AddWithValue("contraseña", objeto.Contraseña);
                        cmd.Parameters.AddWithValue("IdCargo", objeto.IdCargo);
                        cmd.CommandType = CommandType.StoredProcedure;
                        cmd.ExecuteNonQuery();
                    }
                }

                return Ok(new { mensaje = "Empleado guardado correctamente" });
            }
            catch (Exception error)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new { mensaje = $"Error: {error.Message}", response = (object)null });
            }
        }

        [HttpDelete]
        [Route("Eliminar/{idEmpleado:int}")]
        public IActionResult Eliminar(int idEmpleado)
        {
            try
            {
                using (var connection = new SqlConnection(cadenaSQL))
                {
                    connection.Open();
                    using (var cmd = new SqlCommand("sp_eliminar_Empleado", connection))
                    {
                        cmd.Parameters.AddWithValue("idEmpleado", idEmpleado);
                        cmd.CommandType = CommandType.StoredProcedure;
                        cmd.ExecuteNonQuery();
                    }
                }

                return Ok(new { mensaje = "Empleado eliminado correctamente" });
            }
            catch (Exception error)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new { mensaje = $"Error: {error.Message}", response = (object)null });
            }
        }

        private string HashPassword(string password)
        {
            if (string.IsNullOrEmpty(password))
                throw new ArgumentNullException(nameof(password), "La contraseña no puede ser nula o vacía");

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

        public class LoginRequest
        {
            public string User { get; set; }
            public string Password { get; set; }
        }

        [HttpPost]
        [Route("login")]
        public IActionResult Login([FromBody] LoginRequest loginRequest)
        {
            if (loginRequest == null || string.IsNullOrEmpty(loginRequest.User) || string.IsNullOrEmpty(loginRequest.Password))
            {
                return BadRequest("Usuario y contraseña son requeridos.");
            }

            try
            {
                using (SqlConnection conn = new SqlConnection(cadenaSQL))
                {
                    SqlCommand cmd = new SqlCommand("sp_ValidarUsuario", conn);
                    cmd.CommandType = CommandType.StoredProcedure;

                    string hashedPassword = HashPassword(loginRequest.Password);
                    cmd.Parameters.AddWithValue("@Usuario", loginRequest.User);
                    cmd.Parameters.AddWithValue("@Contrasena", hashedPassword);

                    conn.Open();
                    using (SqlDataReader reader = cmd.ExecuteReader())
                    {
                        if (reader.Read())
                        {

                            if (!reader.IsDBNull(reader.GetOrdinal("IdEmpleado")))
                            {
                                int idEmpleado = reader.GetInt32(reader.GetOrdinal("IdEmpleado"));
                                string nombreEmpleado = reader.GetString(reader.GetOrdinal("NombreEmpleado"));
                                string nombreCargo = reader.GetString(reader.GetOrdinal("NombreCargo"));
                                string mensaje = reader.GetString(reader.GetOrdinal("Mensaje"));

                                return Ok(new { IdEmpleado = idEmpleado, NombreEmpleado = nombreEmpleado, NombreCargo = nombreCargo, mensaje = mensaje });
                            }
                            else
                            {
                                return Unauthorized(new { mensaje = reader.GetString(reader.GetOrdinal("Mensaje")) });
                            }
                        }
                        else
                        {
                            return Unauthorized(new { mensaje = "Credenciales incorrectas" });
                        }
                    }
                }
            }
            catch (Exception error)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new { mensaje = $"Error: {error.Message}", response = (object)null });
            }
        }
    }
}
