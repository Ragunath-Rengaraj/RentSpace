using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RentalBookingSystem.API.Models
{
    public enum BookingStatus
    {
        Pending,
        Confirmed,
        Cancelled,
        Completed
    }

    public class Booking
    {
        [Key]
        public int BookingId { get; set; }

        [Required]
        public int SpaceId { get; set; }

        [ForeignKey("SpaceId")]
        public RentalSpace Space { get; set; } = null!;

        [Required]
        public int CustomerId { get; set; }

        [ForeignKey("CustomerId")]
        public User Customer { get; set; } = null!;

        public DateTime BookingDate { get; set; } = DateTime.UtcNow;

        public DateTime MoveInDate { get; set; }
        
        public DateTime? MoveOutDate { get; set; }

        [Column(TypeName = "decimal(10,2)")]
        public decimal TotalAmount { get; set; }

        [Column(TypeName = "varchar(20)")]
        public BookingStatus Status { get; set; } = BookingStatus.Pending;

        public string? SpecialRequests { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
