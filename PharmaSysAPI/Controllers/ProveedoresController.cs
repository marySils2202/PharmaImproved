using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;
using PharmaSysAPI.Models;
using System.Collections.Generic;
using System.Collections;
using Microsoft.AspNetCore.Cors;
using Microsoft.AspNetCore.Authorization;

namespace PharmaSysAPI.Controllers
{
    
    [EnableCors("ReglasCors")]
    [Route("api/[controller]")]
    [ApiController]
    public class ProveedoresController : ControllerBase
    {
        private readonly string cadenaSQL;

        public ProveedoresController(IConfiguration config)
        {
            cadenaSQL = config.GetConnectionString("CadenaSQL");
        }

        [HttpGet]
        [Route("Lista")]
        public IActionResult Lista()
        {
            List<Proveedores> proveedores = new List<Proveedores>();

            try
            {
                using (var connection = new SqlConnection(cadenaSQL))
                {
                    connection.Open();
                    using (var cmd = new SqlCommand("sp_lista_Proveedores", connection))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;

                        using (var reader = cmd.ExecuteReader())
                        {
                            while (reader.Read())
                            {
                                proveedores.Add(new Proveedores()
                                {
                                    IdProveedor = reader.GetInt32("IdProveedor"),
                                    NombreProveedor = reader.GetString("NombreProveedor"),
                                    DireccionProveedor = reader.GetString("DirecciónProveedor"),
                                    RUC = reader.GetString("RUC"),
                                    TelefonoProveedor = reader.GetInt32("TelefonoProveedor"),
                                    EmailProveedor = reader.GetString("EmailProveedor")
                                });
                            }
                        }
                    }
                    return Ok(new { mensaje = "OK", response = proveedores });
                }


            }
            catch (Exception error)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new { mensaje = $"Error: {error.Message}", response = (object)null });
            }
        }
        [HttpGet]
        [Route("Obtener/{idProveedor:int}")]

        public IActionResult Obtener(int idProveedor)
        {
            List<Proveedores> proveedores = new List<Proveedores>();
            Proveedores proveedor = new Proveedores();

            try
            {
                using (var connection = new SqlConnection(cadenaSQL))
                {
                    connection.Open();
                    using (var cmd = new SqlCommand("sp_lista_Proveedores", connection))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;

                        using (var reader = cmd.ExecuteReader())
                        {
                            while (reader.Read())
                            {
                                proveedores.Add(new Proveedores()
                                {
                                    IdProveedor = reader.GetInt32("IdProveedor"),
                                    NombreProveedor = reader.GetString("NombreProveedor"),
                                    DireccionProveedor = reader.GetString(reader.GetOrdinal("DirecciónProveedor")),
                                    TelefonoProveedor = reader.GetInt32("TelefonoProveedor"),
                                    RUC = reader.GetString("RUC"),
                                    EmailProveedor = reader.GetString("EmailProveedor")

                                });
                            }
                        }
                    }
                }
                proveedor = proveedores.Where(item => item.IdProveedor == idProveedor).FirstOrDefault();
                return Ok(new { mensaje = "OK", response = proveedor });
            }

            catch (Exception error)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new { mensaje = $"Error: {error.Message}", response = (object)null });
            }
        }



        [HttpGet]
        [Route("Obtener/{nombreProveedor}")]
        public IActionResult Obtener(string nombreProveedor)
        {
            List<Proveedores> Proveedores = new List<Proveedores>();

            try
            {
                using (var connection = new SqlConnection(cadenaSQL))
                {
                    connection.Open();

                    string query = "SELECT IdProveedor, NombreProveedor, EmailProveedor, TelefonoProveedor, DirecciónProveedor, RUC " +
                                   "FROM Proveedores   WHERE NombreProveedor LIKE '%' + @nombreProveedor + '%' and Eliminado =0";

                    using (var cmd = new SqlCommand(query, connection))
                    {
                        cmd.Parameters.AddWithValue("@nombreProveedor", nombreProveedor);

                        using (var reader = cmd.ExecuteReader())
                        {
                            while (reader.Read())
                            {
                                Proveedores.Add(new Proveedores()
                                {
                                    IdProveedor = reader.GetInt32(reader.GetOrdinal("IdProveedor")),
                                    NombreProveedor = reader.GetString(reader.GetOrdinal("NombreProveedor")),
                                    EmailProveedor = reader.GetString(reader.GetOrdinal("EmailProveedor")),
                                    TelefonoProveedor = reader.GetInt32(reader.GetOrdinal("TelefonoProveedor")),
                                    DireccionProveedor = reader.GetString(reader.GetOrdinal("DirecciónProveedor")),
                                    RUC = reader.GetString(reader.GetOrdinal("RUC"))
                                });
                            }
                        }
                    }
                }

                if (Proveedores.Count > 0)
                {
                    return Ok(new { mensaje = "OK", response = Proveedores });
                }
                else
                {
                    return NotFound(new { mensaje = "Clientes no encontrados", response = (object)null });
                }
            }
            catch (Exception error)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new { mensaje = $"Error: {error.Message}", response = (object)null });
            }
        }


        [HttpPost]
        [Route("Guardar")]

        public IActionResult Guardar([FromBody] Proveedores objeto)
        {


            try
            {
                using (var connection = new SqlConnection(cadenaSQL))
                {
                    connection.Open();
                    using (var cmd = new SqlCommand("sp_guardar_Proveedores", connection))
                    {
                        cmd.Parameters.AddWithValue("nombre", objeto.NombreProveedor);
                        cmd.Parameters.AddWithValue("direccion", objeto.DireccionProveedor);
                        cmd.Parameters.AddWithValue("ruc", objeto.RUC);
                        cmd.Parameters.AddWithValue("telefono", objeto.TelefonoProveedor);
                        cmd.Parameters.AddWithValue("email", objeto.EmailProveedor);


                        cmd.CommandType = CommandType.StoredProcedure;
                        cmd.ExecuteNonQuery();
                    }
                }

                return Ok(new { mensaje = "OK" });

            }

            catch (Exception error)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new { mensaje = $"Error: {error.Message}", response = (object)null });
            }
        }
        [HttpPut]
        [Route("Editar")]

        public IActionResult Editar([FromBody] Proveedores objeto)
        {


            try
            {
                using (var connection = new SqlConnection(cadenaSQL))
                {
                    connection.Open();
                    using (var cmd = new SqlCommand("sp_ActualizarProveedor", connection))
                    {
                        cmd.Parameters.AddWithValue("IdProveedor", objeto.IdProveedor == 0 ? DBNull.Value : objeto.IdProveedor);
                        cmd.Parameters.AddWithValue("NombreProveedorAct", objeto.NombreProveedor is null ? DBNull.Value : objeto.NombreProveedor);
                        cmd.Parameters.AddWithValue("RUCAct", objeto.RUC is null ? DBNull.Value : objeto.RUC);
                        cmd.Parameters.AddWithValue("TelefonoProveedorAct", objeto.TelefonoProveedor == 0 ? DBNull.Value : objeto.TelefonoProveedor);
                        cmd.Parameters.AddWithValue("DireccionProveedorAct", objeto.DireccionProveedor is null ? DBNull.Value : objeto.DireccionProveedor);
                        cmd.Parameters.AddWithValue("EmailProveedorAct", objeto.EmailProveedor is null ? DBNull.Value : objeto.EmailProveedor);

                        cmd.CommandType = CommandType.StoredProcedure;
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
        [HttpDelete]
        [Route("Eliminar/{idProveedor:int}")]

        public IActionResult Eliminar(int idProveedor)
        {


            try
            {
                using (var connection = new SqlConnection(cadenaSQL))
                {
                    connection.Open();
                    using (var cmd = new SqlCommand("sp_eliminar_Proveedor", connection))
                    {
                        cmd.Parameters.AddWithValue("idProveedor", idProveedor);


                        cmd.CommandType = CommandType.StoredProcedure;
                        cmd.ExecuteNonQuery();



                    }
                }

                return StatusCode(StatusCodes.Status200OK, new { mensaje = "Eliminado" });

            }

            catch (Exception error)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new { mensaje = $"Error: {error.Message}", response = (object)null });
            }
        }
        [HttpPost]
        [Route("ValidarDuplicados")]
        public IActionResult ValidarDuplicados([FromBody] Proveedores proveedor)
        {
            try
            {
                using (var connection = new SqlConnection(cadenaSQL))
                {
                    connection.Open();
                    string query = @"
                SELECT COUNT(1)
                FROM Proveedores
                WHERE Eliminado = 0 
                    AND (NombreProveedor = @Nombre OR TelefonoProveedor = @Telefono OR EmailProveedor = @Email OR RUC = @RUC)
                    AND (@IdProveedor = 0 OR IdProveedor != @IdProveedor)";

                    using (var cmd = new SqlCommand(query, connection))
                    {
                        cmd.Parameters.AddWithValue("@Nombre", proveedor.NombreProveedor);
                        cmd.Parameters.AddWithValue("@Telefono", proveedor.TelefonoProveedor);
                        cmd.Parameters.AddWithValue("@Email", proveedor.EmailProveedor);
                        cmd.Parameters.AddWithValue("@RUC", proveedor.RUC);
                        cmd.Parameters.AddWithValue("@IdProveedor", proveedor.IdProveedor);

                        int existe = Convert.ToInt32(cmd.ExecuteScalar());
                        return Ok(new { existe = existe > 0 });
                    }
                }
            }
            catch (Exception error)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new { mensaje = $"Error: {error.Message}" });
            }
        }

    }
}