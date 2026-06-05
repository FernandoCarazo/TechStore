using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace TechStoreAPI.Models
{
    public class User
    {
        public int UserId { get; set; }
        
        [Required]
        [MaxLength(255)]
        public string FullName { get; set; } = string.Empty;
        
        [Required]
        [MaxLength(255)]
        public string Email { get; set; } = string.Empty;
        
        [Required]
        [JsonIgnore]
        public string PasswordHash { get; set; } = string.Empty;
        
        public string? ShippingAddress { get; set; }
        
        public string? CreditCardInfo { get; set; }
        
        public string? ProfileImageUrl { get; set; }
        
        public bool IsAdmin { get; set; } = false;

        // Navigation properties
        public ICollection<Cart> Carts { get; set; } = new List<Cart>();
        public ICollection<Order> Orders { get; set; } = new List<Order>();
        public ICollection<Review> Reviews { get; set; } = new List<Review>();
    }
}
