using Microsoft.EntityFrameworkCore;
using RentalBookingSystem.API.Models;

namespace RentalBookingSystem.API.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<User> Users { get; set; }
        public DbSet<RentalSpace> RentalSpaces { get; set; }
        public DbSet<SpaceImage> SpaceImages { get; set; }
        public DbSet<SpaceAmenity> SpaceAmenities { get; set; }
        public DbSet<Booking> Bookings { get; set; }
        public DbSet<Review> Reviews { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // User
            modelBuilder.Entity<User>(entity =>
            {
                entity.HasKey(u => u.UserId);
                entity.HasIndex(u => u.Email).IsUnique();
                entity.Property(u => u.Role).HasDefaultValue("Customer");
                entity.Property(u => u.IsActive).HasDefaultValue(true);
                entity.Property(u => u.CreatedAt).HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP");
            });

            // RentalSpace
            modelBuilder.Entity<RentalSpace>(entity =>
            {
                entity.HasKey(s => s.SpaceId);
                entity.Property(s => s.RentAmount).HasColumnType("decimal(10,2)");
                entity.Property(s => s.DepositAmount).HasColumnType("decimal(10,2)");
                entity.Property(s => s.AreaSqFt).HasColumnType("decimal(10,2)");
                entity.Property(s => s.Status).HasDefaultValue(SpaceStatus.Active);
                entity.Property(s => s.CreatedAt).HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP");
                entity.Property(s => s.UpdatedAt).HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP");

                entity.HasOne(s => s.Vendor)
                      .WithMany(u => u.RentalSpaces)
                      .HasForeignKey(s => s.VendorId)
                      .OnDelete(DeleteBehavior.Cascade);
            });

            // SpaceImage
            modelBuilder.Entity<SpaceImage>(entity =>
            {
                entity.HasKey(i => i.ImageId);
                entity.HasOne(i => i.Space)
                      .WithMany(s => s.Images)
                      .HasForeignKey(i => i.SpaceId)
                      .OnDelete(DeleteBehavior.Cascade);
            });

            // SpaceAmenity
            modelBuilder.Entity<SpaceAmenity>(entity =>
            {
                entity.HasKey(a => a.AmenityId);
                entity.HasOne(a => a.Space)
                      .WithMany(s => s.Amenities)
                      .HasForeignKey(a => a.SpaceId)
                      .OnDelete(DeleteBehavior.Cascade);
            });

            // Booking
            modelBuilder.Entity<Booking>(entity =>
            {
                entity.HasKey(b => b.BookingId);
                entity.Property(b => b.TotalAmount).HasColumnType("decimal(10,2)");
                entity.Property(b => b.Status).HasDefaultValue(BookingStatus.Pending);
                entity.Property(b => b.CreatedAt).HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP");

                entity.HasOne(b => b.Space)
                      .WithMany(s => s.Bookings)
                      .HasForeignKey(b => b.SpaceId)
                      .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(b => b.Customer)
                      .WithMany(u => u.Bookings)
                      .HasForeignKey(b => b.CustomerId)
                      .OnDelete(DeleteBehavior.Restrict);
            });

            // Review
            modelBuilder.Entity<Review>(entity =>
            {
                entity.HasKey(r => r.ReviewId);
                entity.Property(r => r.CreatedAt).HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP");

                entity.HasOne(r => r.Space)
                      .WithMany(s => s.Reviews)
                      .HasForeignKey(r => r.SpaceId)
                      .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(r => r.Customer)
                      .WithMany(u => u.Reviews)
                      .HasForeignKey(r => r.CustomerId)
                      .OnDelete(DeleteBehavior.Restrict);
            });
        }
    }
}
