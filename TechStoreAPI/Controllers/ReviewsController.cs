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
    public class ReviewsController : ControllerBase
    {
        private readonly TechStoreDbContext _context;

        public ReviewsController(TechStoreDbContext context)
        {
            _context = context;
        }

        private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        // GET: api/Reviews/product/5
        [HttpGet("product/{productId}")]
        public async Task<ActionResult<IEnumerable<Review>>> GetProductReviews(int productId)
        {
            return await _context.Reviews
                .Include(r => r.User)
                .Where(r => r.ProductId == productId)
                .OrderByDescending(r => r.CreatedAt)
                .ToListAsync();
        }

        // POST: api/Reviews
        [HttpPost]
        [Authorize]
        public async Task<IActionResult> PostReview(Review review)
        {
            var userId = GetUserId();
            review.UserId = userId;
            review.CreatedAt = DateTime.Now;

            // Validate that the user has purchased the product
            var hasPurchased = await _context.Orders
                .AnyAsync(o => o.UserId == userId && 
                               o.OrderDetails.Any(od => od.ProductId == review.ProductId));

            if (!hasPurchased)
            {
                return BadRequest("You can only review products you have purchased.");
            }

            // Check if user already reviewed this product
            var existingReview = await _context.Reviews
                .FirstOrDefaultAsync(r => r.UserId == userId && r.ProductId == review.ProductId);

            if (existingReview != null)
            {
                return BadRequest("You have already reviewed this product.");
            }

            _context.Reviews.Add(review);
            await _context.SaveChangesAsync();

            return Ok(review);
        }
    }
}
