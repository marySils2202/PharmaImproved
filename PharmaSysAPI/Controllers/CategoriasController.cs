using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;
using PharmaSysAPI.Models;
using System.Collections.Generic;
using System.Collections;
using Microsoft.AspNetCore.Cors;
using System;
using Microsoft.AspNetCore.Authorization;

namespace PharmaSysAPI.Controllers
{
   
    [EnableCors("ReglasCors")]
    [Route("api/[controller]")]
    [ApiController]
    public class CategoriasController : ControllerBase
    {
        private readonly string cadenaSQL;

        public CategoriasController(IConfiguration config)
        {
            cadenaSQL = config.GetConnectionString("CadenaSQL");
        }

        [HttpGet]
        [Route("Lista")]
        public IActionResult Lista()
        {
            List<Categoria> categorias = new List<Categoria>();

            try
            {
                using (var connection = new SqlConnection(cadenaSQL))
                {
                    connection.Open();
                    using (var cmd = new SqlCommand("sp_lista_Categorias", connection))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;

                        using (var reader = cmd.ExecuteReader())
                        {
                            while (reader.Read())
                            {
                                categorias.Add(new Categoria()
                                {
                                    IdCategoría = reader.GetInt32(reader.GetOrdinal("IdCategoría")),
                                    NombreCategoría = reader.GetString(reader.GetOrdinal("NombreCategoría"))
                                });
                            }
                        }
                    }
                    return Ok(new { mensaje = "OK", response = categorias });
                }
            }
            catch (Exception error)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new { mensaje = $"Error: {error.Message}", response = (object)null });
            }
        }

        [HttpPost]
        [Route("Guardar")]
        public IActionResult Guardar([FromBody] Categoria objeto)
        {
            try
            {
                using (var connection = new SqlConnection(cadenaSQL))
                {
                    connection.Open();
                    using (var cmd = new SqlCommand("sp_guardar_Categoria", connection))
                    {
                        cmd.Parameters.AddWithValue("nombre", objeto.NombreCategoría);
                        cmd.Parameters.AddWithValue("eliminado", objeto.Eliminado);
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
        public IActionResult Editar([FromBody] Categoria objeto)
        {
            if (objeto == null)
            {
                return BadRequest(new { mensaje = "El objeto no puede ser nulo." });
            }

            try
            {
                using (var connection = new SqlConnection(cadenaSQL))
                {
                    connection.Open();
                    using (var cmd = new SqlCommand("sp_editar_Categoria", connection))
                    {
                       
                        cmd.CommandType = CommandType.StoredProcedure;

                        if (objeto.IdCategoría <= 0)
                        {
                            return BadRequest(new { mensaje = "ID de categoría inválido." });
                        }

                        cmd.Parameters.AddWithValue("@idCategoria", objeto.IdCategoría);
                        cmd.Parameters.AddWithValue("@nombreCategoria", string.IsNullOrEmpty(objeto.NombreCategoría) ? DBNull.Value : objeto.NombreCategoría);

                        cmd.ExecuteNonQuery();
                    }
                }

                return Ok(new { mensaje = "Editado" });
            }
            catch (SqlException sqlEx)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new { mensaje = $"Error de SQL: {sqlEx.Message}" });
            }
            catch (Exception error)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new { mensaje = $"Error: {error.Message}", response = (object)null });
            }
        }


        [HttpDelete]
        [Route("Eliminar/{idCategoria:int}")]

        public IActionResult Eliminar(int idCategoria)
        {
            try
            {
                using (var connection = new SqlConnection(cadenaSQL))
                {
                    connection.Open();
                    using (var cmd = new SqlCommand("sp_eliminar_Categoria", connection))
                    {
                        cmd.Parameters.AddWithValue("id", idCategoria);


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
    }
}