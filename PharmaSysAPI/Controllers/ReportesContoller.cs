using AspNetCore.Reporting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PharmaSysAPI.Models;
using PharmaSysAPI.Servicios;
using System.Data;


namespace PharmaSysAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ReportesController : ControllerBase
    {
        private readonly ServiDB _serviDB;

        public ReportesController(ServiDB servicioDB)
        {
            _serviDB = servicioDB;
        }



        [HttpGet("Productos")]
        public IActionResult ObtenerStockBajo()
        {
            var dt = _serviDB.ObtenerStockBajo();
            string path = Path.Combine(Directory.GetCurrentDirectory(), "Reportes", "RpStockBajo.rdlc");

            LocalReport reporte = new LocalReport(path);
            reporte.AddDataSource("dsStockBajo", dt);

            var result = reporte.Execute(RenderType.Pdf);

            //return File(result.MainStream, "application/pdf", "ReporteProductosConStockBajo.pdf");

            Response.Headers.Add("Content-Disposition", $"inline; filename=ReporteProductosConStockBajo.pdf");
            return File(result.MainStream, "application/pdf");
        }

        [HttpGet("Productos/Lista")]
        public IActionResult ObtenerProductos()
        {
            var dt = _serviDB.ObtenerProductos();
            string path = Path.Combine(Directory.GetCurrentDirectory(), "Reportes", "RpProductos.rdlc");

            LocalReport reporte = new LocalReport(path);
            reporte.AddDataSource("dsProductos", dt);

            var result = reporte.Execute(RenderType.Pdf);

            //return File(result.MainStream, "application/pdf", "ReporteProductos.pdf");

            Response.Headers.Add("Content-Disposition", $"inline; filename=ReporteProductos.pdf");
            return File(result.MainStream, "application/pdf");
        }

        [HttpGet("Proveedores")]
        public IActionResult ObtnerProveedores()
        {
            var dt = _serviDB.ObtenerProveedores();
            string path = Path.Combine(Directory.GetCurrentDirectory(), "Reportes", "RpProveedores.rdlc");

            LocalReport reporte = new LocalReport(path);
            reporte.AddDataSource("dsProveedores", dt);

            var result = reporte.Execute(RenderType.Pdf);

            //return File(result.MainStream, "application/pdf", "ReporteProductosConStockBajo.pdf");

            Response.Headers.Add("Content-Disposition", $"inline; filename=ReporteProveedores.pdf");
            return File(result.MainStream, "application/pdf");
        }

        [HttpGet("Empleados")]
        public IActionResult ObtenerEmpleados()
        {
            var dt = _serviDB.ObtenerEmpleados();
            string path = Path.Combine(Directory.GetCurrentDirectory(), "Reportes", "RpEmpleados.rdlc");

            LocalReport reporte = new LocalReport(path);
            reporte.AddDataSource("dsEmpleados", dt);

            var result = reporte.Execute(RenderType.Pdf);

            //return File(result.MainStream, "application/pdf", "ReporteProductosConStockBajo.pdf");

            Response.Headers.Add("Content-Disposition", $"inline; filename=ReporteEmpleados.pdf");
            return File(result.MainStream, "application/pdf");
        }

        [HttpGet("Clientes")]
        public IActionResult ObtenerDatosCliente()
        {
            var dt = _serviDB.ObtenerDatosClientes();
            string path = Path.Combine(Directory.GetCurrentDirectory(), "Reportes", "ReporteClientes.rdlc");

            LocalReport reporte = new LocalReport(path);
            reporte.AddDataSource("dsClientes", dt);

            var result = reporte.Execute(RenderType.Pdf);

            //return File(result.MainStream, "application/pdf", "ReporteClientes.pdf");
            Response.Headers.Add("Content-Disposition", $"inline; filename=ReporteClientes.pdf");
            return File(result.MainStream, "application/pdf");

        }


        [HttpGet("Ventas/{fechainicio}/{fechafin}")]
        public IActionResult ObtenerReporteVentasPorFecha(DateTime fechainicio, DateTime fechafin)
        {
            DataTable dtVentaxFecha = _serviDB.ObtenerDatosVentaspPorFecha(fechainicio, fechafin);
            DataTable dtVentaxPeriodo = _serviDB.ObtenerDatosVentasxPeriodo(fechainicio, fechafin);

            string path = Path.Combine(Directory.GetCurrentDirectory(), "Reportes", "ReporteVentasxFecha.rdlc");

            LocalReport reporte = new LocalReport(path);

            reporte.AddDataSource("dsVentasPorFecha", dtVentaxFecha);
            reporte.AddDataSource("dsVentasxPeriodo", dtVentaxPeriodo);

            var parametros = new Dictionary<string, string>
            {
                { "FechaInicio", fechainicio.ToString("yyyy-MM-dd") },
                { "FechaFin", fechafin.ToString("yyyy-MM-dd") }
            };

            var result = reporte.Execute(RenderType.Pdf, parameters: parametros);

            //return File(result.MainStream, "application/pdf", $"ReporteVentas_{fechainicio:yyyyMMdd}_{fechafin:yyyyMMdd}.pdf");
            Response.Headers.Add("Content-Disposition", $"inline; filename=ReporteVentas_{fechainicio:yyyyMMdd}_{fechafin:yyyyMMdd}.pdf");
            return File(result.MainStream, "application/pdf");

        }

        [HttpGet("Ventas/{idVenta}")]
        public IActionResult ObtenerVentasId(int idVenta)
        {
            var dt = _serviDB.ObtenerVentaPorId(idVenta);

            string path = Path.Combine(Directory.GetCurrentDirectory(), "Reportes", "RpVentaxId.rdlc");

            LocalReport reporte = new LocalReport(path);
            reporte.AddDataSource("dsDetallesVenta", dt);

            var parametros = new Dictionary<string, string>
            {
                { "IdVenta", idVenta.ToString() }
            };

            var result = reporte.Execute(RenderType.Pdf, parameters: parametros);

            //return File(result.MainStream, "application/pdf", $"ReporteVenta_{idVenta}.pdf");

            Response.Headers.Add("Content-Disposition", $"inline; filename=ReporteVenta_{idVenta}.pdf");
            return File(result.MainStream, "application/pdf");
        }


        [HttpGet("Compras/{fechainicio}/{fechafin}")]
        public IActionResult ObtenerReporteComprasPorFecha(DateTime fechainicio, DateTime fechafin)
        {
            DataTable dtCompraxFecha = _serviDB.ObtenerDatosCompraspPorFecha(fechainicio, fechafin);
            DataTable dtCompraxPeriodo = _serviDB.ObtenerComprasxPeriodo(fechainicio, fechafin);

            string path = Path.Combine(Directory.GetCurrentDirectory(), "Reportes", "ReporteComprasxFecha.rdlc");

            LocalReport reporte = new LocalReport(path);

            reporte.AddDataSource("dsDetallesCompra", dtCompraxFecha);
            reporte.AddDataSource("dsComprasxPeriodo", dtCompraxPeriodo);
        

            var parametros = new Dictionary<string, string>
            {
                { "FechaInicio", fechainicio.ToString("yyyy-MM-dd") },
                { "FechaFin", fechafin.ToString("yyyy-MM-dd") }
            };


            var result = reporte.Execute(RenderType.Pdf, parameters: parametros);

            //return File(result.MainStream, "application/pdf", $"ReporteCompras_{fechainicio:yyyyMMdd}_{fechafin:yyyyMMdd}.pdf");
            Response.Headers.Add("Content-Disposition", $"inline; filename=ReporteCompras_{fechainicio:yyyyMMdd}_{fechafin:yyyyMMdd}.pdf");
            return File(result.MainStream, "application/pdf");

        }


        [HttpGet("Ventas/PorCliente/{nombreCliente}")]
        public IActionResult ObtenerVentasxCliente(string nombreCliente)
        {
            var dt = _serviDB.ObtenerVentaxCliente(nombreCliente);

            string path = Path.Combine(Directory.GetCurrentDirectory(), "Reportes", "RpVentasxCliente.rdlc");

            LocalReport reporte = new LocalReport(path);
            reporte.AddDataSource("dsVentasxCliente", dt);

            var parametros = new Dictionary<string, string>
            {
                { "NombreCliente", nombreCliente.ToString() }
            };

            var result = reporte.Execute(RenderType.Pdf, parameters: parametros);

            //return File(result.MainStream, "application/pdf", $"ReporteVentas_{nombreCliente}.pdf");
            Response.Headers.Add("Content-Disposition", $"inline; filename=ReporteVentas_{nombreCliente}.pdf");
            return File(result.MainStream, "application/pdf");
        }


        [HttpGet("ListaVentas")]
        public IActionResult ObtenerListaVentas()
        {
            var dt = _serviDB.ObtenerListaVentas();
            string path = Path.Combine(Directory.GetCurrentDirectory(), "Reportes", "RpListaVentas.rdlc");

            LocalReport reporte = new LocalReport(path);
            reporte.AddDataSource("dsListaVentas", dt);

            var result = reporte.Execute(RenderType.Pdf);

            //return File(result.MainStream, "application/pdf", "ReporteListaVentas.pdf");

            Response.Headers.Add("Content-Disposition", $"inline; filename=ReporteListaVentas.pdf");
            return File(result.MainStream, "application/pdf");

        }


        [HttpGet("Compras/{idCompra}")]
        public IActionResult ObtenerComprasId(int idCompra)
        {
            var dt = _serviDB.ObtenerCompraPorId(idCompra);

            string path = Path.Combine(Directory.GetCurrentDirectory(), "Reportes", "ReporteCompaxId.rdlc");

            LocalReport reporte = new LocalReport(path);
            reporte.AddDataSource("dsCompraxId", dt);

            var parametros = new Dictionary<string, string>
            {
                { "IdCompra", idCompra.ToString() }
            };

            var result = reporte.Execute(RenderType.Pdf, parameters: parametros);

            //return File(result.MainStream, "application/pdf", $"ReporteCompra_{idCompra}.pdf");

            Response.Headers.Add("Content-Disposition", $"inline; filename=ReporteCompra_{idCompra}.pdf");
            return File(result.MainStream, "application/pdf");
        }

        [HttpGet("ListaCompras")]
        public IActionResult ObtenerListaCompras()
        {
            var dt = _serviDB.ObtenerListaCompras();
            string path = Path.Combine(Directory.GetCurrentDirectory(), "Reportes", "RpListaCompras.rdlc");

            LocalReport reporte = new LocalReport(path);
            reporte.AddDataSource("dsListaCompra", dt);

            var result = reporte.Execute(RenderType.Pdf);

            //return File(result.MainStream, "application/pdf", "ReporteListaVentas.pdf");

            Response.Headers.Add("Content-Disposition", $"inline; filename=ReporteListaCompras.pdf");
            return File(result.MainStream, "application/pdf");

        }
        [HttpGet("ListaComprasPendientes")]
        public IActionResult ObtenerListaComprasPendientes()
        {
            var dt = _serviDB.ObtenerListaCompras();
            string path = Path.Combine(Directory.GetCurrentDirectory(), "Reportes", "RpListaComprasPendientes.rdlc");

            LocalReport reporte = new LocalReport(path);
            reporte.AddDataSource("dsComprasPendientes", dt);

            var result = reporte.Execute(RenderType.Pdf);

            //return File(result.MainStream, "application/pdf", "ReporteListaVentas.pdf");

            Response.Headers.Add("Content-Disposition", $"inline; filename=ReporteListaComprasPendientes.pdf");
            return File(result.MainStream, "application/pdf");

        }



        [HttpGet("CreditosPendientes")]
        public IActionResult ObtenerCreditosPendientes()
        {
            var dt = _serviDB.ObtenerCreditosPendientes();
            string path = Path.Combine(Directory.GetCurrentDirectory(), "Reportes", "ReporteCreditosPendientes.rdlc");

            LocalReport reporte = new LocalReport(path);
            reporte.AddDataSource("dsCreditosPendientes", dt);

            var result = reporte.Execute(RenderType.Pdf);

            //return File(result.MainStream, "application/pdf", "ReporteCréditosPendientes.pdf");

            Response.Headers.Add("Content-Disposition", $"inline; filename=ReporteCreditosPendientes.pdf");
            return File(result.MainStream, "application/pdf");

        }

        [HttpGet("Creditos/{idVenta}")]
        public IActionResult ObtenerCreditoxId(int idVenta)
        {
            var dt = _serviDB.ObtenerCreditoPorId(idVenta);

            string path = Path.Combine(Directory.GetCurrentDirectory(), "Reportes", "rpCreditoxId.rdlc");

            LocalReport reporte = new LocalReport(path);
            reporte.AddDataSource("dsDetallesCredito", dt);

            var parametros = new Dictionary<string, string>
            {
                { "IdVenta", idVenta.ToString() }
            };

            var result = reporte.Execute(RenderType.Pdf, parameters: parametros);

            //return File(result.MainStream, "application/pdf", $"ReporteVenta_{idVenta}.pdf");

            Response.Headers.Add("Content-Disposition", $"inline; filename=ReporteVenta_{idVenta}.pdf");
            return File(result.MainStream, "application/pdf");
        }


    }
}
