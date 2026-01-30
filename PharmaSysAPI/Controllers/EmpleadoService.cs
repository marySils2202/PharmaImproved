using Microsoft.AspNetCore.Cors;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PharmaSysAPI.Services;
using System.Net.Mail;
using System.Net;

namespace PharmaSysAPI.Controllers
{
    [EnableCors("ReglasCors")]
    [Route("api/[controller]")]
    [ApiController]
    public class RestablecerController : ControllerBase
    {
        private readonly EmpleadoService _empleadoService;

        public RestablecerController(EmpleadoService empleadoService)
        {
            _empleadoService = empleadoService;
        }

        public class RestablecerContraseñaRequest
        {
            public string Email { get; set; }
        }

        [HttpPost("restablecer-contraseña")]
        public async Task<IActionResult> RestablecerContraseña([FromBody] RestablecerContraseñaRequest request)
        {
            if (string.IsNullOrEmpty(request.Email))
            {
                return BadRequest(new { mensaje = "El email es requerido." });
            }

            var empleado = await _empleadoService.ObtenerEmpleadoPorEmail(request.Email);

            if (empleado == null)
            {
                return NotFound(new { mensaje = "Usuario no encontrado." });
            }

            var nuevaContraseña = await _empleadoService.GenerarContraseña();

            await _empleadoService.ActualizarContraseña(empleado.IdEmpleado, nuevaContraseña);

            try
            {
                await EnviarCorreo(empleado.Email, nuevaContraseña);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { mensaje = "Error al enviar el correo electrónico.", error = ex.Message });
            }

            return Ok(new { mensaje = "Se ha enviado un correo electrónico con la nueva contraseña." });
        }

        private async Task EnviarCorreo(string emailDestino, string nuevaContraseña)
        {
            var mensaje = new MailMessage("pharmasysofficial@gmail.com", emailDestino)
            {
                Subject = "Restablecer Contraseña",
                Body = $"Su nueva contraseña es: {nuevaContraseña}",
                IsBodyHtml = true
            };

            using (var cliente = new SmtpClient("smtp.gmail.com", 587))
            {
                string smtpContraseña = "wdvvrxzdbwtcbgxg";
                cliente.Credentials = new NetworkCredential("pharmasysofficial@gmail.com", smtpContraseña);
                cliente.EnableSsl = true;
                await cliente.SendMailAsync(mensaje);
            }
        }

    }

}