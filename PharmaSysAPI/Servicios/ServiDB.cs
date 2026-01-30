using PharmaSysAPI.Models;
using System.Data;
using System.Data.SqlClient;

namespace PharmaSysAPI.Servicios
{
    public class ServiDB
    {
        private readonly IConfiguration _config;

        public ServiDB(IConfiguration config)
        {
            _config = config;
        }

        #region Productos
        public DataTable ObtenerStockBajo()
        {
            DataTable dt = new DataTable();

            string query = "select * from vStockBajo";

            string conexion = _config.GetConnectionString("CadenaSQL");

            using (SqlConnection conn = new SqlConnection(conexion))
            {
                using (SqlCommand cmd = new SqlCommand(query, conn))
                {
                    conn.Open();

                    using (SqlDataAdapter da = new SqlDataAdapter(cmd))
                    {
                        da.Fill(dt);
                    }
                }
            }
            return dt;
        }

        public DataTable ObtenerProductos()
        {
            DataTable dt = new DataTable();

            string query = "select * from vProductos";

            string conexion = _config.GetConnectionString("CadenaSQL");

            using (SqlConnection conn = new SqlConnection(conexion))
            {
                using (SqlCommand cmd = new SqlCommand(query, conn))
                {
                    conn.Open();

                    using (SqlDataAdapter da = new SqlDataAdapter(cmd))
                    {
                        da.Fill(dt);
                    }
                }
            }
            return dt;
        }

        public DataTable ObtenerProveedores()
        {
            DataTable dt = new DataTable();

            string query = "select * from vProveedores";

            string conexion = _config.GetConnectionString("CadenaSQL");

            using (SqlConnection conn = new SqlConnection(conexion))
            {
                using (SqlCommand cmd = new SqlCommand(query, conn))
                {
                    conn.Open();

                    using (SqlDataAdapter da = new SqlDataAdapter(cmd))
                    {
                        da.Fill(dt);
                    }
                }
            }
            return dt;
        }

        public DataTable ObtenerEmpleados()
        {
            DataTable dt = new DataTable();

            string query = "select * from vEmpleados";

            string conexion = _config.GetConnectionString("CadenaSQL");

            using (SqlConnection conn = new SqlConnection(conexion))
            {
                using (SqlCommand cmd = new SqlCommand(query, conn))
                {
                    conn.Open();

                    using (SqlDataAdapter da = new SqlDataAdapter(cmd))
                    {
                        da.Fill(dt);
                    }
                }
            }
            return dt;
        }

        #endregion

        #region Clientes
        public DataTable ObtenerDatosClientes()
        {
            DataTable dt = new DataTable();

            string query = "select * from vClientes";

            string conexion = _config.GetConnectionString("CadenaSQL");

            using (SqlConnection conn = new SqlConnection(conexion))
            {
                using (SqlCommand cmd = new SqlCommand(query, conn))
                {
                    conn.Open();

                    using (SqlDataAdapter da = new SqlDataAdapter(cmd))
                    {
                        da.Fill(dt);
                    }
                }
            }
            return dt;
        }
        #endregion

        #region Ventas
        public DataTable ObtenerDatosVentaspPorFecha(DateTime fechainicio, DateTime fechafin)
        {
            DataTable dt = new DataTable();
            string query = "SELECT * FROM vDetallesVenta WHERE FechaVenta BETWEEN @fechainicio AND @fechafin ORDER BY IdVenta ASC";
            string conexion = _config.GetConnectionString("CadenaSQL");

            using (SqlConnection conn = new SqlConnection(conexion))
            {
                using (SqlCommand cmd = new SqlCommand(query, conn))
                {
                    cmd.Parameters.AddWithValue("@fechainicio", fechainicio);
                    cmd.Parameters.AddWithValue("@fechafin", fechafin);

                    conn.Open();
                    using (SqlDataAdapter da = new SqlDataAdapter(cmd))
                    {
                        da.Fill(dt);
                    }
                }
            }
            return dt;
        }

        public DataTable ObtenerDatosVentasxPeriodo(DateTime fechainicio, DateTime fechafin)
        {
            DataTable dt = new DataTable();

            string query = "SELECT * FROM vVentasPorPeriodo WHERE FechaVenta BETWEEN @fechainicio AND @fechafin ORDER BY Periodo ASC";
            string conexion = _config.GetConnectionString("CadenaSQL");

            using (SqlConnection conn = new SqlConnection(conexion))
            {
                using (SqlCommand cmd = new SqlCommand(query, conn))
                {
                    cmd.Parameters.AddWithValue("@fechainicio", fechainicio);
                    cmd.Parameters.AddWithValue("@fechafin", fechafin);

                    conn.Open();
                    using (SqlDataAdapter da = new SqlDataAdapter(cmd))
                    {
                        da.Fill(dt);
                    }
                }
            }
            return dt;
        }

        public DataTable ObtenerVentaPorId(int idVenta)
        {
            DataTable dt = new DataTable();
            string query = "select * from vVentaxId where IdVenta= @IdVenta";
            string conexion = _config.GetConnectionString("CadenaSQL");

            using (SqlConnection conn = new SqlConnection(conexion))
            {
                using (SqlCommand cmd = new SqlCommand(query, conn))
                {
                    cmd.Parameters.AddWithValue("@IdVenta", idVenta);

                    conn.Open();
                    using (SqlDataAdapter da = new SqlDataAdapter(cmd))
                    {
                        da.Fill(dt);
                    }
                }
            }
            return dt;
        }
       

        public DataTable ObtenerVentaxCliente(string nombreCliente)
        {
            DataTable dt = new DataTable();
            string query = "select IdVenta, FechaVenta, Productos, Total from vDetallesVenta where Cliente like '%' + @NombreCliente + '%'";
            string conexion = _config.GetConnectionString("CadenaSQL");

            using (SqlConnection conn = new SqlConnection(conexion))
            {
                using (SqlCommand cmd = new SqlCommand(query, conn))
                {
                    cmd.Parameters.AddWithValue("@NombreCliente", nombreCliente);

                    conn.Open();
                    using (SqlDataAdapter da = new SqlDataAdapter(cmd))
                    {
                        da.Fill(dt);
                    }
                }
            }
            return dt;
        }

        public DataTable ObtenerListaVentas()
        {
            DataTable dt = new DataTable();

            string query = "select* from vDetallesVenta order by IdVenta asc";

            string conexion = _config.GetConnectionString("CadenaSQL");

            using (SqlConnection conn = new SqlConnection(conexion))
            {
                using (SqlCommand cmd = new SqlCommand(query, conn))
                {
                    conn.Open();

                    using (SqlDataAdapter da = new SqlDataAdapter(cmd))
                    {
                        da.Fill(dt);
                    }
                }
            }
            return dt;
        }

        #endregion


        #region Compras
        public DataTable ObtenerDatosCompraspPorFecha(DateTime fechainicio, DateTime fechafin)
        {
            DataTable dt = new DataTable();
            string query = "SELECT * FROM vDetallesCompra WHERE FechaCompra BETWEEN @fechainicio AND @fechafin ORDER BY IdCompra ASC";
            string conexion = _config.GetConnectionString("CadenaSQL");

            using (SqlConnection conn = new SqlConnection(conexion))
            {
                using (SqlCommand cmd = new SqlCommand(query, conn))
                {
                    cmd.Parameters.AddWithValue("@fechainicio", fechainicio);
                    cmd.Parameters.AddWithValue("@fechafin", fechafin);

                    conn.Open();
                    using (SqlDataAdapter da = new SqlDataAdapter(cmd))
                    {
                        da.Fill(dt);
                    }
                }
            }
            return dt;
        }


        public DataTable ObtenerComprasxPeriodo(DateTime fechainicio, DateTime fechafin)
        {
            DataTable dt = new DataTable();

            string query = "SELECT * FROM vComprasPorPeriodo WHERE FechaCompra BETWEEN @fechainicio AND @fechafin ORDER BY Periodo ASC";
            string conexion = _config.GetConnectionString("CadenaSQL");

            using (SqlConnection conn = new SqlConnection(conexion))
            {
                using (SqlCommand cmd = new SqlCommand(query, conn))
                {
                    cmd.Parameters.AddWithValue("@fechainicio", fechainicio);
                    cmd.Parameters.AddWithValue("@fechafin", fechafin);

                    conn.Open();
                    using (SqlDataAdapter da = new SqlDataAdapter(cmd))
                    {
                        da.Fill(dt);
                    }
                }
            }
            return dt;
        }

        public DataTable ObtenerCompraPorId(int idCompra)
        {
            DataTable dt = new DataTable();
            string query = "select * from vCompraxId where IdCompra= @IdCompra";
            string conexion = _config.GetConnectionString("CadenaSQL");

            using (SqlConnection conn = new SqlConnection(conexion))
            {
                using (SqlCommand cmd = new SqlCommand(query, conn))
                {
                    cmd.Parameters.AddWithValue("@IdCompra", idCompra);

                    conn.Open();
                    using (SqlDataAdapter da = new SqlDataAdapter(cmd))
                    {
                        da.Fill(dt);
                    }
                }
            }
            return dt;
        }

        public DataTable ObtenerListaCompras()
        {
            DataTable dt = new DataTable();

            string query = "select * from vDetallesCompra";

            string conexion = _config.GetConnectionString("CadenaSQL");

            using (SqlConnection conn = new SqlConnection(conexion))
            {
                using (SqlCommand cmd = new SqlCommand(query, conn))
                {
                    conn.Open();

                    using (SqlDataAdapter da = new SqlDataAdapter(cmd))
                    {
                        da.Fill(dt);
                    }
                }
            }
            return dt;
        }
        public DataTable ObtenerListaComprasPendientes()
        {
            DataTable dt = new DataTable();

            string query = "SELECT * From vComprasPendientes";

            string conexion = _config.GetConnectionString("CadenaSQL");

            using (SqlConnection conn = new SqlConnection(conexion))
            {
                using (SqlCommand cmd = new SqlCommand(query, conn))
                {
                    conn.Open();

                    using (SqlDataAdapter da = new SqlDataAdapter(cmd))
                    {
                        da.Fill(dt);
                    }
                }
            }
            return dt;
        }
        #endregion


        #region Creditos
        public DataTable ObtenerCreditosPendientes()
        {
            DataTable dt = new DataTable();

            string query = "select * from vCréditosPendientes";

            string conexion = _config.GetConnectionString("CadenaSQL");

            using (SqlConnection conn = new SqlConnection(conexion))
            {
                using (SqlCommand cmd = new SqlCommand(query, conn))
                {
                    conn.Open();

                    using (SqlDataAdapter da = new SqlDataAdapter(cmd))
                    {
                        da.Fill(dt);
                    }
                }
            }
            return dt;
        }
        #endregion

        public DataTable ObtenerCreditoPorId(int idVenta)
        {
            DataTable dt = new DataTable();
            string query = "select * from vDetallesCredito where IdVenta= @IdVenta";
            string conexion = _config.GetConnectionString("CadenaSQL");

            using (SqlConnection conn = new SqlConnection(conexion))
            {
                using (SqlCommand cmd = new SqlCommand(query, conn))
                {
                    cmd.Parameters.AddWithValue("@IdVenta", idVenta);

                    conn.Open();
                    using (SqlDataAdapter da = new SqlDataAdapter(cmd))
                    {
                        da.Fill(dt);
                    }
                }
            }
            return dt;
        }
    }
}
