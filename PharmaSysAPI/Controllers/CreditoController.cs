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
    public class CreditoController : ControllerBase
    {
        private readonly string cadenaSQL;

        public CreditoController(IConfiguration config)
        {
            cadenaSQL = config.GetConnectionString("CadenaSQL");
        }

        [HttpGet]
        [Route("Lista")]
        public IActionResult Lista()
        {
            List<Ventas> creditos = new List<Ventas>();

            try
            {
                using (var connection = new SqlConnection(cadenaSQL))
                {
                    connection.Open();
                    using (var cmd = new SqlCommand("sp_lista_Creditos", connection))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;

                        using (var reader = cmd.ExecuteReader())
                        {
                            while (reader.Read())
                            {
                                creditos.Add(new Ventas()
                                {
                                    IdVenta = reader.GetInt32("IdVenta"),
                                    tipoFactura = reader.GetString("TipoFactura"),
                                    fechaVenta = reader.GetDateTime("fechaVenta"),
                                    idCliente = reader.GetInt32("idCliente"),
                                    idEmpleado = reader.GetInt32("idEmpleado"),
                                    totalVenta = reader.GetDecimal("totalVenta"),
                                    tipoPago = reader.GetString("tipoPago"),
                                    iva = reader.GetDecimal("iva"),
                                    estado = reader.GetString("estado")
                                });
                            }

                        }
                    }
                    return Ok(new { mensaje = "OK", response = creditos });
                }


            }
            catch (Exception error)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new { mensaje = $"Error: {error.Message}", response = (object)null });
            }
        }
        [HttpGet]
        [Route("Obtener/{IdCredito:int}")]

        public IActionResult Obtener(int IdCredito)
        {
            List<Ventas> creditos = new List<Ventas>();
            Ventas credito = new Ventas();

            try
            {
                using (var connection = new SqlConnection(cadenaSQL))
                {
                    connection.Open();
                    using (var cmd = new SqlCommand("sp_lista_Creditos", connection))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;

                        using (var reader = cmd.ExecuteReader())
                        {
                            while (reader.Read())
                            {
                                creditos.Add(new Ventas()
                                {
                                    IdVenta = reader.GetInt32("IdVenta"),
                                    tipoFactura = reader.GetString("tipoFactura"),
                                    fechaVenta = reader.GetDateTime("fechaVenta"),
                                    idCliente = reader.GetInt32("idCliente"),
                                    idEmpleado = reader.GetInt32("idEmpleado"),
                                    totalVenta = reader.GetDecimal("totalVenta"),
                                    tipoPago = reader.GetString("tipoPago"),
                                    iva = reader.GetDecimal("iva"),
                                    estado = reader.GetString("estado")

                                });
                            }
                        }
                    }
                }
                credito = creditos.Where(item => item.IdVenta == IdCredito).FirstOrDefault();
                return Ok(new { mensaje = "OK", response = credito });
            }

            catch (Exception error)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new { mensaje = $"Error: {error.Message}", response = (object)null });
            }
        }

        
       
        
    }
}