using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TechStoreAPI.Models
{
    public class Product
    {
        public int ProductId { get; set; }
        
        [Required]
        [MaxLength(255)]
        public string Name { get; set; } = string.Empty;
        
        [Required]
        [MaxLength(100)]
        public string Category { get; set; } = string.Empty;
        
        [Required]
        [MaxLength(100)]
        public string Brand { get; set; } = string.Empty;
        
        [Required]
        public int Stock { get; set; } = 0;
        
        [Required]
        [Column(TypeName = "decimal(18, 2)")]
        public decimal Price { get; set; } = 0;

        [Required]
        public string ImageUrl { get; set; } = string.Empty;
        
        public bool IsActive { get; set; } = true;

        // Navigation properties
        public ICollection<CartDetail> CartDetails { get; set; } = new List<CartDetail>();
        public ICollection<OrderDetail> OrderDetails { get; set; } = new List<OrderDetail>();
        public ICollection<Review> Reviews { get; set; } = new List<Review>();
    }
}
