using System.ComponentModel.DataAnnotations;

namespace TechStoreAPI.Models
{
    public class Review
    {
        public int ReviewId { get; set; }
        
        [Required]
        public int UserId { get; set; }
        
        [Required]
        public int ProductId { get; set; }
        
        public string? Comment { get; set; }
        
        [Required]
        [Range(1, 5)]
        public int Rating { get; set; }
        
        public DateTime CreatedAt { get; set; } = DateTime.Now;

        // Navigation properties
        public User User { get; set; } = null!;
        public Product Product { get; set; } = null!;
    }
}
