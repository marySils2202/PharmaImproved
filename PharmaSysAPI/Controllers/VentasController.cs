using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;
using PharmaSysAPI.Models;
using System.Collections.Generic;
using System.Collections;
using Azure;
using Microsoft.AspNetCore.Cors;
using Microsoft.AspNetCore.Authorization;
using AspNetCore.Reporting;
using PharmaSysAPI.Servicios;

namespace PharmaSysAPI.Controllers
{

    [EnableCors("ReglasCors")]
    [Route("api/[controller]")]
    [ApiController]
    public class VentasController : ControllerBase
    {
        private readonly ServiDB _serviDB;
        private readonly string cadenaSQL;
      

        public VentasController(IConfiguration config, ServiDB serviDB)
        {
            cadenaSQL = config.GetConnectionString("CadenaSQL");
            _serviDB = serviDB;
        }

        [HttpGet]
        [Route("Lista")]
        public IActionResult Lista()
        {
            List<Ventas> ventas = new List<Ventas>();

            try
            {
                using (var connection = new SqlConnection(cadenaSQL))
                {
                    connection.Open();
                    using (var cmd = new SqlCommand("sp_lista_Ventas", connection))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;

                        using (var reader = cmd.ExecuteReader())
                        {
                            while (reader.Read())
                            {
                                ventas.Add(new Ventas()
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
                    return Ok(new { mensaje = "OK", response = ventas });
                }


            }
            catch (Exception error)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new { mensaje = $"Error: {error.Message}", response = (object)null });
            }
        }
        [HttpGet]
        [Route("Obtener/{IdVenta:int}")]

        public IActionResult Obtener(int IdVenta)
        {
            List<Ventas> ventas = new List<Ventas>();
            Ventas venta = new Ventas();

            try
            {
                using (var connection = new SqlConnection(cadenaSQL))
                {
                    connection.Open();
                    using (var cmd = new SqlCommand("sp_lista_Ventas", connection))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;

                        using (var reader = cmd.ExecuteReader())
                        {
                            while (reader.Read())
                            {
                                ventas.Add(new Ventas()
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
                venta = ventas.Where(item => item.IdVenta == IdVenta).FirstOrDefault();
                return Ok(new { mensaje = "OK", response = venta });
            }

            catch (Exception error)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new { mensaje = $"Error: {error.Message}", response = (object)null });
            }
        }

        [HttpPost]
        [Route("Guardar")]
        public IActionResult Guardar([FromBody] Ventas objeto)
        {
            try
            {
                int idVentaGenerada;

                using (var connection = new SqlConnection(cadenaSQL))
                {
                    connection.Open();
                    using (var cmd = new SqlCommand("sp_guardar_Venta", connection))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;
                        cmd.Parameters.AddWithValue("tipoFactura", objeto.tipoFactura);
                        cmd.Parameters.AddWithValue("fechaVenta", objeto.fechaVenta);
                        cmd.Parameters.AddWithValue("idCliente", objeto.idCliente);
                        cmd.Parameters.AddWithValue("idEmpleado", objeto.idEmpleado);
                        cmd.Parameters.AddWithValue("totalVenta", objeto.totalVenta);
                        cmd.Parameters.AddWithValue("tipoPago", objeto.tipoPago);
                        cmd.Parameters.AddWithValue("iva", objeto.iva);
                        cmd.Parameters.AddWithValue("estado", objeto.estado);


                        cmd.Parameters.AddWithValue("plazo", objeto.Plazo == 0 ? (object)DBNull.Value : objeto.Plazo);

                        idVentaGenerada = Convert.ToInt32(cmd.ExecuteScalar());
                    }
                }

                return Ok(new { mensaje = "OK", idVenta = idVentaGenerada });
            }
            catch (Exception error)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new { mensaje = $"Error: {error.Message}", response = (object)null });
            }
        }

        [HttpGet]
        [Route("ObtenerUltimoIdVenta")]
        public IActionResult ObtenerUltimoIdVenta()
        {
            int ultimoIdVenta;

            string query = "SELECT TOP 1 IdVenta FROM Ventas ORDER BY IdVenta DESC;";

            try
            {
                using (var connection = new SqlConnection(cadenaSQL))
                {
                    connection.Open();
                    using (var cmd = new SqlCommand(query, connection))
                    {
                        ultimoIdVenta = Convert.ToInt32(cmd.ExecuteScalar());
                    }
                }

                return Ok(new { idVenta = ultimoIdVenta });
            }
            catch (Exception error)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new { mensaje = $"Error: {error.Message}", response = (object)null });
            }
        }
        [HttpPost("Facturas/Imprimir")]
       
        public IActionResult GenerarFacturaYEnviarAImpresion(int IdVenta)
        {
            var dt = _serviDB.ObtenerVentaPorId(IdVenta);

            string path = Path.Combine(Directory.GetCurrentDirectory(), "Reportes", "RpVentaxId.rdlc");

            LocalReport reporte = new LocalReport(path);
            reporte.AddDataSource("dsDetallesVenta", dt);

            var parametros = new Dictionary<string, string>
            {
                { "IdVenta", IdVenta.ToString() }
            };

            var result = reporte.Execute(RenderType.Pdf, parameters: parametros);

            return File(result.MainStream, "application/pdf", $"ReporteVenta_{IdVenta}.pdf");
        }
    }
}