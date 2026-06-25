using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TechStoreAPI.Data;
using TechStoreAPI.Models;

namespace TechStoreAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CouponsController : ControllerBase
    {
        private readonly TechStoreDbContext _context;

        public CouponsController(TechStoreDbContext context)
        {
            _context = context;
        }

        // GET: api/Coupons
        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<IEnumerable<Coupon>>> GetCoupons()
        {
            return await _context.Coupons.ToListAsync();
        }

        // POST: api/Coupons/generate
        [HttpPost("generate")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<Coupon>> GenerateCoupon(int percentage)
        {
            if (percentage != 5 && percentage != 8 && percentage != 10)
            {
                return BadRequest("Invalid percentage. Only 5, 8, and 10 are allowed.");
            }

            var code = "TECH" + percentage + "-" + Guid.NewGuid().ToString().Substring(0, 6).ToUpper();
            
            var coupon = new Coupon
            {
                Code = code,
                DiscountPercentage = percentage,
                CreatedAt = DateTime.Now,
                IsActive = true
            };

            _context.Coupons.Add(coupon);
            await _context.SaveChangesAsync();

            return Ok(coupon);
        }

        // DELETE: api/Coupons/5
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteCoupon(int id)
        {
            var coupon = await _context.Coupons.FindAsync(id);
            if (coupon == null)
            {
                return NotFound();
            }

            coupon.IsActive = false;
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // GET: api/Coupons/validate/CODE
        [HttpGet("validate/{code}")]
        [Authorize]
        public async Task<ActionResult<Coupon>> ValidateCoupon(string code)
        {
            if (string.IsNullOrWhiteSpace(code))
            {
                return BadRequest("Coupon code cannot be empty.");
            }

            var coupon = await _context.Coupons
                .FirstOrDefaultAsync(c => c.Code == code);

            if (coupon == null)
            {
                return NotFound("Coupon code does not exist.");
            }

            if (!coupon.IsActive)
            {
                return BadRequest("Coupon code is no longer active.");
            }

            return Ok(coupon);
        }
    }
}
