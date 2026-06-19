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
    public class CartController : ControllerBase
    {
        private readonly TechStoreDbContext _context;

        public CartController(TechStoreDbContext context)
        {
            _context = context;
        }

        private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        private async Task<Cart?> FetchCartWithProducts(int userId)
        {
            return await _context.Carts
                .Include(c => c.CartDetails)
                .ThenInclude(cd => cd.Product)
                .AsNoTracking()
                .FirstOrDefaultAsync(c => c.UserId == userId);
        }

        // GET: api/Cart
        [HttpGet]
        public async Task<ActionResult<Cart>> GetCart()
        {
            var userId = GetUserId();
            var cart = await FetchCartWithProducts(userId);

            if (cart == null)
            {
                cart = new Cart { UserId = userId };
                _context.Carts.Add(cart);
                await _context.SaveChangesAsync();
                
                // Return the newly created cart (it will have no details yet)
                return Ok(cart);
            }

            return Ok(cart);
        }

        // POST: api/Cart/add
        [HttpPost("add")]
        public async Task<IActionResult> AddToCart(int productId, int quantity)
        {
            var userId = GetUserId();
            var cart = await _context.Carts
                .Include(c => c.CartDetails)
                .FirstOrDefaultAsync(c => c.UserId == userId);

            if (cart == null)
            {
                cart = new Cart { UserId = userId };
                _context.Carts.Add(cart);
                await _context.SaveChangesAsync();
            }

            var product = await _context.Products.FindAsync(productId);
            if (product == null || !product.IsActive) return NotFound("Product not found.");
            if (product.Stock < quantity) return BadRequest("Not enough stock.");

            var cartDetail = cart.CartDetails.FirstOrDefault(cd => cd.ProductId == productId);
            if (cartDetail == null)
            {
                cartDetail = new CartDetail
                {
                    CartId = cart.CartId,
                    ProductId = productId,
                    Quantity = quantity,
                    UnitPrice = product.Price
                };
                _context.CartDetails.Add(cartDetail);
            }
            else
            {
                cartDetail.Quantity += quantity;
                cartDetail.UnitPrice = product.Price;
            }
            
            await _context.SaveChangesAsync();

            // Use the helper method to get a fresh, fully-included cart without tracking issues
            return Ok(await FetchCartWithProducts(userId));
        }

        // DELETE: api/Cart/remove/5
        [HttpDelete("remove/{productId}")]
        public async Task<IActionResult> RemoveFromCart(int productId)
        {
            var userId = GetUserId();
            var cart = await _context.Carts
                .Include(c => c.CartDetails)
                .FirstOrDefaultAsync(c => c.UserId == userId);

            if (cart == null) return NotFound();

            var cartDetail = cart.CartDetails.FirstOrDefault(cd => cd.ProductId == productId);
            if (cartDetail == null) return NotFound();

            if (cartDetail.Quantity > 1)
            {
                cartDetail.Quantity--;
            }
            else
            {
                _context.CartDetails.Remove(cartDetail);
            }
            await _context.SaveChangesAsync();

            // Use the helper method to get a fresh, fully-included cart without tracking issues
            return Ok(await FetchCartWithProducts(userId));
        }

        // DELETE: api/Cart/remove-all/5
        [HttpDelete("remove-all/{productId}")]
        public async Task<IActionResult> RemoveAllFromCart(int productId)
        {
            var userId = GetUserId();
            var cart = await _context.Carts
                .Include(c => c.CartDetails)
                .FirstOrDefaultAsync(c => c.UserId == userId);

            if (cart == null) return NotFound();

            var cartDetail = cart.CartDetails.FirstOrDefault(cd => cd.ProductId == productId);
            if (cartDetail == null) return NotFound();

            _context.CartDetails.Remove(cartDetail);
            await _context.SaveChangesAsync();

            // Use the helper method to get a fresh, fully-included cart without tracking issues
            return Ok(await FetchCartWithProducts(userId));
        }
    }
}
