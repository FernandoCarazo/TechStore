using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TechStoreAPI.Models
{
    public class Order
    {
        public int OrderId { get; set; }
        
        [Required]
        public int UserId { get; set; }
        
        public int? CouponId { get; set; }
        
        public DateTime OrderDate { get; set; } = DateTime.Now;
        
        [Required]
        [Column(TypeName = "decimal(18, 2)")]
        public decimal TotalAmount { get; set; }
        
        [Required]
        [MaxLength(50)]
        public string Status { get; set; } = "Pending";

        // Navigation properties
        public User User { get; set; } = null!;
        public Coupon? Coupon { get; set; }
        public ICollection<OrderDetail> OrderDetails { get; set; } = new List<OrderDetail>();
    }
}
