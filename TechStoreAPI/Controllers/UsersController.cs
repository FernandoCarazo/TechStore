using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TechStoreAPI.Data;
using TechStoreAPI.DTOs;
using TechStoreAPI.Models;

namespace TechStoreAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UsersController : ControllerBase
    {
        private readonly TechStoreDbContext _context;

        public UsersController(TechStoreDbContext context)
        {
            _context = context;
        }

        private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        // GET: api/Users
        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<IEnumerable<User>>> GetUsers()
        {
            return await _context.Users.ToListAsync();
        }

        // POST: api/Users/toggle-admin/5
        [HttpPost("toggle-admin/{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> ToggleAdmin(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
            {
                return NotFound();
            }

            user.IsAdmin = !user.IsAdmin;
            _context.Entry(user).Property(u => u.IsAdmin).IsModified = true;
            await _context.SaveChangesAsync();

            return Ok(new { userId = user.UserId, fullName = user.FullName, isAdmin = user.IsAdmin });
        }

        // PUT: api/Users/profile
        [HttpPut("profile")]
        [Authorize]
        public async Task<IActionResult> UpdateProfile(UpdateProfileDto profileDto)
        {
            var userId = GetUserId();
            var user = await _context.Users.FindAsync(userId);
            if (user == null) return NotFound();

            if (user.Email != profileDto.Email && await _context.Users.AnyAsync(u => u.Email == profileDto.Email))
            {
                return BadRequest(new { message = "Email already exists." });
            }

            user.FullName = profileDto.FullName;
            user.Email = profileDto.Email;
            user.CreditCardInfo = profileDto.CreditCardInfo;
            user.ProfileImageUrl = profileDto.ProfileImageUrl;
            user.ShippingAddress = profileDto.ShippingAddress;

            if (!string.IsNullOrEmpty(profileDto.Password))
            {
                user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(profileDto.Password);
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                user = new
                {
                    user.UserId,
                    user.FullName,
                    user.Email,
                    user.IsAdmin,
                    user.ProfileImageUrl,
                    user.CreditCardInfo,
                    user.ShippingAddress
                }
            });
        }
    }
}
