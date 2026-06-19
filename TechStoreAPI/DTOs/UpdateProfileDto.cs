using System.ComponentModel.DataAnnotations;

namespace TechStoreAPI.DTOs
{
    public class UpdateProfileDto
    {
        [Required]
        [MaxLength(255)]
        public string FullName { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        [MaxLength(255)]
        public string Email { get; set; } = string.Empty;

        public string? Password { get; set; }

        public string? CreditCardInfo { get; set; }

        public string? ProfileImageUrl { get; set; }

        public string? ShippingAddress { get; set; }
    }
}
