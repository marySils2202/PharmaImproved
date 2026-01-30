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
    public class ControlCreditoController : ControllerBase
    {
        private readonly string cadenaSQL;

        public ControlCreditoController(IConfiguration config)
        {
            cadenaSQL = config.GetConnectionString("CadenaSQL");
        }

        [HttpGet]
        [Route("Lista")]
        public IActionResult Lista()
        {
            List<ControlCrédito> Controlescredito = new List<ControlCrédito>();

            try
            {
                using (var connection = new SqlConnection(cadenaSQL))
                {
                    connection.Open();
                    using (var cmd = new SqlCommand("sp_lista_ControlesCredito", connection))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;

                        using (var reader = cmd.ExecuteReader())
                        {
                            while (reader.Read())
                            {
                                Controlescredito.Add(new ControlCrédito()
                                {
                                    IdControlCrédito = reader.GetInt32("IdControlCrédito"),
                                    MontoAbono = reader.GetDecimal("MontoAbono"),
                                    NumeroAbono = reader.GetInt32("NumeroAbono"),
                                    IdVenta = reader.GetInt32("IdVenta"),
                                    Estado = reader.GetString("Estado")
                                  
                                });
                            }


                        }
                    }
                    return Ok(new { mensaje = "OK", response = Controlescredito });
                }


            }
            catch (Exception error)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new { mensaje = $"Error: {error.Message}", response = (object)null });
            }
        }
        [HttpGet]
        [Route("Obtener/{IdControlCredito:int}")]

        public IActionResult Obtener(int IdControlCredito)
        {
            List<ControlCrédito> Controles = new List<ControlCrédito>();
            ControlCrédito control = new ControlCrédito();

            try
            {
                using (var connection = new SqlConnection(cadenaSQL))
                {
                    connection.Open();
                    using (var cmd = new SqlCommand("sp_lista_ControlesCredito", connection))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;

                        using (var reader = cmd.ExecuteReader())
                        {
                            while (reader.Read())
                            {
                                Controles.Add(new ControlCrédito()
                                {
                                    IdControlCrédito = reader.GetInt32("IdControlCrédito"),  
                                    MontoAbono = reader.GetDecimal("MontoAbono"),
                                    NumeroAbono = reader.GetInt32("NumeroAbono"),
                                    IdVenta = reader.GetInt32("IdVenta"),
                                    Estado = reader.GetString("Estado")
                                    

                                });
                            }
                        }
                    }
                }
                control = Controles.Where(item => item.IdControlCrédito == IdControlCredito).FirstOrDefault();
                return Ok(new { mensaje = "OK", response = control });
            }

            catch (Exception error)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new { mensaje = $"Error: {error.Message}", response = (object)null });
            }
        }
        [HttpPut]
        [Route("ActualizarAbono")]
        public IActionResult ActualizarAbono([FromBody] ControlCrédito abono)
        {
            if (abono == null || abono.IdControlCrédito == 0)
            {
                return BadRequest("El abono no puede ser nulo y debe tener un IdControlCrédito válido.");
            }

            try
            {
                ActualizarDatosAbono(abono);

                return Ok("Abono actualizado y estado cambiado.");
            }
            catch (Exception ex)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new { mensaje = $"Error: {ex.Message}", response = (object)null });
            }
        }

        private void ActualizarDatosAbono(ControlCrédito abono)
        {
            using (var connection = new SqlConnection(cadenaSQL))
            {
                connection.Open();
                using (var cmd = new SqlCommand("sp_actualizar_FechaAbonoYEstado", connection))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    
                    cmd.Parameters.AddWithValue("IdControlCredito", abono.IdControlCrédito);
                    cmd.Parameters.AddWithValue("MontoAbono", abono.MontoAbono);
                    cmd.Parameters.AddWithValue("FechaAbono", abono.FechaAbono);
                    cmd.Parameters.AddWithValue("Estado", abono.Estado ?? "Pagado"); 

                    cmd.ExecuteNonQuery();
                }
            }
        }

        [HttpPost]
        [Route("Guardar")]

        public IActionResult Guardar([FromBody] ControlCrédito objeto)
        {


            try
            {
                using (var connection = new SqlConnection(cadenaSQL))
                {
                    connection.Open();
                    using (var cmd = new SqlCommand("sp_guardar_ControlCredito", connection))
                    {
             
                        cmd.Parameters.AddWithValue("MontoAbono", objeto.MontoAbono);
                        cmd.Parameters.AddWithValue("FechaAbono", objeto.FechaAbono);
                        cmd.Parameters.AddWithValue("NumeroAbono", objeto.NumeroAbono);
                        cmd.Parameters.AddWithValue("idVenta", objeto.IdVenta);
                        cmd.Parameters.AddWithValue("Estado", objeto.Estado);
                       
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
    }
}

