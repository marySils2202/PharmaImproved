namespace PharmaSysAPI.Models
{
    public class ControlCrédito
    {
       public int IdControlCrédito { get; set;} 
       public decimal MontoAbono { get; set; } 
       public DateTime FechaAbono { get; set; }
        public int  NumeroAbono { get; set; }
        public int  IdVenta { get; set; }

        public string Estado { get; set; }

      

    }
}
 