using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TechStoreAPI.Data;
using TechStoreAPI.Models;

namespace TechStoreAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class OrdersController : ControllerBase
    {
        private readonly TechStoreDbContext _context;

        public OrdersController(TechStoreDbContext context)
        {
            _context = context;
        }

        private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        // GET: api/Orders
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Order>>> GetUserOrders()
        {
            var userId = GetUserId();
            return await _context.Orders
                .Include(o => o.OrderDetails)
                .ThenInclude(od => od.Product)
                .Where(o => o.UserId == userId)
                .OrderByDescending(o => o.OrderDate)
                .ToListAsync();
        }

        // POST: api/Orders/checkout
        [HttpPost("checkout")]
        public async Task<IActionResult> Checkout(string? couponCode)
        {
            var userId = GetUserId();
            var cart = await _context.Carts
                .Include(c => c.CartDetails)
                .ThenInclude(cd => cd.Product)
                .FirstOrDefaultAsync(c => c.UserId == userId);

            if (cart == null || !cart.CartDetails.Any())
            {
                return BadRequest("Cart is empty.");
            }

            // Validate stock
            foreach (var detail in cart.CartDetails)
            {
                if (detail.Product.Stock < detail.Quantity)
                {
                    return BadRequest($"Not enough stock for {detail.Product.Name}.");
                }
            }

            decimal subtotal = cart.CartDetails.Sum(cd => cd.Quantity * cd.Product.Price);
            decimal discount = 0;
            Coupon? coupon = null;

            if (!string.IsNullOrEmpty(couponCode))
            {
                coupon = await _context.Coupons.FirstOrDefaultAsync(c => c.Code == couponCode && c.IsActive);
                if (coupon != null)
                {
                    discount = subtotal * (coupon.DiscountPercentage / 100m);
                }
            }

            var order = new Order
            {
                UserId = userId,
                CouponId = coupon?.CouponId,
                OrderDate = DateTime.Now,
                TotalAmount = subtotal - discount,
                Status = "Completed"
            };

            foreach (var detail in cart.CartDetails)
            {
                order.OrderDetails.Add(new OrderDetail
                {
                    ProductId = detail.ProductId,
                    Quantity = detail.Quantity,
                    UnitPrice = detail.Product.Price // "Snapshot" of the price
                });

                // Update stock
                detail.Product.Stock -= detail.Quantity;
            }

            _context.Orders.Add(order);
            _context.CartDetails.RemoveRange(cart.CartDetails); // Clear cart
            
            await _context.SaveChangesAsync();

            return Ok(new { orderId = order.OrderId, message = "Purchase completed successfully! Would you like to continue shopping?" });
        }
    }
}
