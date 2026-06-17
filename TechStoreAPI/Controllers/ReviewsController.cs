using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TechStoreAPI.Data;
using TechStoreAPI.Models;
using TechStoreAPI.DTOs;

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
        public async Task<IActionResult> PostReview([FromBody] ReviewCreateDto dto)
        {
            var userId = GetUserId();

            // Validate that the user has purchased the product
            var hasPurchased = await _context.Orders
                .AnyAsync(o => o.UserId == userId && 
                               o.OrderDetails.Any(od => od.ProductId == dto.ProductId));

            if (!hasPurchased)
            {
                return BadRequest("You can only review products you have purchased.");
            }

            // Check if user already reviewed this product
            var existingReview = await _context.Reviews
                .FirstOrDefaultAsync(r => r.UserId == userId && r.ProductId == dto.ProductId);

            if (existingReview != null)
            {
                return BadRequest("You have already reviewed this product.");
            }

            var review = new Review
            {
                UserId = userId,
                ProductId = dto.ProductId,
                Rating = dto.Rating,
                Comment = dto.Comment,
                CreatedAt = DateTime.Now
            };

            _context.Reviews.Add(review);
            await _context.SaveChangesAsync();

            // Load the user data to include it in the response
            await _context.Entry(review).Reference(r => r.User).LoadAsync();

            return Ok(review);
        }
    }
}
