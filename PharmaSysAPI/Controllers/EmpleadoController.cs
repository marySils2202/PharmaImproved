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
using Microsoft.AspNetCore.Authorization;

namespace PharmaSysAPI.Controllers
{

    [Route("api/[controller]")]
    [ApiController]
    public class EmpleadoController : ControllerBase
    {
        private readonly string cadenaSQL;

        public EmpleadoController(IConfiguration config)
        {
            cadenaSQL = config.GetConnectionString("CadenaSQL");
        }

        public class EditarEmpleado
        {
            public int IdEmpleado { get; set; }
            public string NombreEmpleado { get; set; }
            public string CédulaEmpleado { get; set; }
            public int TeléfonoEmpleado { get; set; }
            public string Email { get; set; }
            public string DirecciónEmpleado { get; set; }
            public string Genero { get; set; }
            public int IdCargo { get; set; }

        }

        [HttpPut]
        [Route("Editar")]
        public IActionResult Editar([FromBody] EditarEmpleado objeto)
        {
            try
            {
                using (var connection = new SqlConnection(cadenaSQL))
                {
                    connection.Open();
                    using (var cmd = new SqlCommand("sp_editar_Empleados", connection))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;

                        cmd.Parameters.AddWithValue("idEmpleado", objeto.IdEmpleado == 0 ? DBNull.Value : objeto.IdEmpleado);
                        cmd.Parameters.AddWithValue("nombre", objeto.NombreEmpleado ?? (object)DBNull.Value);
                        cmd.Parameters.AddWithValue("cedula", objeto.CédulaEmpleado ?? (object)DBNull.Value);
                        cmd.Parameters.AddWithValue("telefono", objeto.TeléfonoEmpleado == 0 ? (object)DBNull.Value : objeto.TeléfonoEmpleado);
                        cmd.Parameters.AddWithValue("email", objeto.Email ?? (object)DBNull.Value);
                        cmd.Parameters.AddWithValue("direccion", objeto.DirecciónEmpleado ?? (object)DBNull.Value);
                        cmd.Parameters.AddWithValue("genero", objeto.Genero ?? (object)DBNull.Value);
                        cmd.Parameters.AddWithValue("IdCargo", objeto.IdCargo == 0 ? (object)DBNull.Value : objeto.IdCargo);
                       

                        cmd.ExecuteNonQuery();
                    }
                }

                return StatusCode(StatusCodes.Status200OK, new { mensaje = "Editado" });
            }
            catch (Exception error)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new { mensaje = $"Error: {error.Message}", response = (object)null });
            }
        }
    }
}