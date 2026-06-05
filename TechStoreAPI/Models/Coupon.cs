using System.ComponentModel.DataAnnotations;

namespace TechStoreAPI.Models
{
    public class Coupon
    {
        public int CouponId { get; set; }
        
        [Required]
        [MaxLength(50)]
        public string Code { get; set; } = string.Empty;
        
        [Required]
        public int DiscountPercentage { get; set; }
        
        public DateTime CreatedAt { get; set; } = DateTime.Now;
        
        public bool IsActive { get; set; } = true;

        // Navigation properties
        public ICollection<Order> Orders { get; set; } = new List<Order>();
    }
}
