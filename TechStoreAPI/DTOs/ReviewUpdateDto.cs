using System.ComponentModel.DataAnnotations;

namespace TechStoreAPI.DTOs
{
    public class ReviewUpdateDto
    {
        [Range(1, 5)]
        public int Rating { get; set; }

        [Required]
        [MaxLength(1000)]
        public string Comment { get; set; } = string.Empty;
    }
}
