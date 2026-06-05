using System.ComponentModel.DataAnnotations;

namespace TechStoreAPI.Models
{
    public class Cart
    {
        public int CartId { get; set; }
        
        [Required]
        public int UserId { get; set; }
        
        public DateTime CreatedAt { get; set; } = DateTime.Now;

        // Navigation properties
        public User User { get; set; } = null!;
        public ICollection<CartDetail> CartDetails { get; set; } = new List<CartDetail>();
    }
}
