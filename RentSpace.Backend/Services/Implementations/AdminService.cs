using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using RentalBookingSystem.API.Data;
using RentalBookingSystem.API.Models;
using RentalBookingSystem.API.Models.DTOs.Admin;
using RentalBookingSystem.API.Services.Interfaces;

namespace RentalBookingSystem.API.Services.Implementations
{
    public class AdminService : IAdminService
    {
        private readonly AppDbContext _context;

        public AdminService(AppDbContext context)
        {
            _context = context ?? throw new ArgumentNullException(nameof(context));
        }

        public async Task<IEnumerable<UserAdminDto>> GetAllUsersAsync()
        {
            return await _context.Users
                .AsNoTracking()
                .Select(u => new UserAdminDto
                {
                    UserId = u.UserId,
                    FullName = u.FullName ?? string.Empty,
                    Email = u.Email ?? string.Empty,
                    PhoneNumber = u.PhoneNumber ?? string.Empty,
                    Role = u.Role ?? string.Empty,
                    CreatedAt = u.CreatedAt,
                    IsActive = u.IsActive
                })
                .ToListAsync();
        }

        public async Task<bool> DeleteUserAsync(int userId)
        {
            var user = await _context.Users.FindAsync(userId);
            if (user == null) 
            {
                return false;
            }

            _context.Users.Remove(user);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> UpdateUserStatusAsync(int userId, bool isActive)
        {
            var user = await _context.Users.FindAsync(userId);
            if (user == null) 
            {
                return false;
            }

            user.IsActive = isActive;
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<IEnumerable<ListingAdminDto>> GetAllListingsAsync()
        {
            return await _context.Listings
                .AsNoTracking()
                .Include(p => p.SubCategory)
                .Select(p => new ListingAdminDto
                {
                    ListingId = p.Id,
                    Title = p.Title ?? string.Empty,
                    SubCategory = p.SubCategory != null ? p.SubCategory.Name : string.Empty,
                    BasePrice = p.BasePrice,
                    Status = p.Status.ToString() ?? string.Empty,
                    VendorName = p.Vendor != null ? (p.Vendor.FullName ?? string.Empty) : string.Empty,
                    VendorEmail = p.Vendor != null ? (p.Vendor.Email ?? string.Empty) : string.Empty,
                    CreatedAt = p.CreatedAt
                })
                .ToListAsync();
        }

        public async Task<bool> DeleteListingAsync(int listingId)
        {
            var property = await _context.Listings.FindAsync(listingId);
            if (property == null) 
            {
                return false;
            }

            _context.Listings.Remove(property);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<IEnumerable<BookingAdminDto>> GetAllBookingsAsync()
        {
            return await _context.Bookings
                .AsNoTracking()
                .Include(b => b.Customer)
                .Include(b => b.Space)
                .Select(b => new BookingAdminDto
                {
                    BookingId = b.BookingId,
                    CustomerName = b.Customer != null ? (b.Customer.FullName ?? string.Empty) : string.Empty,
                    CustomerEmail = b.Customer != null ? (b.Customer.Email ?? string.Empty) : string.Empty,
                    ListingTitle = b.Space != null ? (b.Space.Title ?? string.Empty) : string.Empty,
                    MoveInDate = b.MoveInDate,
                    Status = b.Status.ToString() ?? string.Empty,
                    CreatedAt = b.CreatedAt
                })
                .ToListAsync();
        }

        public async Task<bool> CancelBookingAsync(int bookingId)
        {
            var booking = await _context.Bookings.FindAsync(bookingId);
            if (booking == null) 
            {
                return false;
            }

            // In a real application, we might update the status to Cancelled rather than hard delete.
            _context.Bookings.Remove(booking); 
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> UpdateUserAsync(int userId, UserAdminDto userDto)
        {
            var user = await _context.Users.FindAsync(userId);
            if (user == null) return false;

            user.FullName = userDto.FullName;
            user.Email = userDto.Email;
            user.PhoneNumber = userDto.PhoneNumber;
            user.Role = userDto.Role;
            user.IsActive = userDto.IsActive;

            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<IEnumerable<UserAdminDto>> GetAllVendorsAsync()
        {
            return await _context.Users
                .AsNoTracking()
                .Where(u => u.Role == "Vendor")
                .Select(u => new UserAdminDto
                {
                    UserId = u.UserId,
                    FullName = u.FullName,
                    Email = u.Email,
                    PhoneNumber = u.PhoneNumber,
                    Role = u.Role,
                    CreatedAt = u.CreatedAt,
                    IsActive = u.IsActive
                })
                .ToListAsync();
        }

        public async Task<bool> ApproveListingAsync(int listingId, bool approve)
        {
            var listing = await _context.Listings.FindAsync(listingId);
            if (listing == null) return false;

            listing.Status = approve ? SpaceStatus.Active : SpaceStatus.Rejected;
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<DashboardStatsDto> GetDashboardStatsAsync()
        {
            var totalUsers = await _context.Users.CountAsync();
            var totalVendors = await _context.Users.CountAsync(u => u.Role == "Vendor");
            var totalListings = await _context.Listings.CountAsync();
            var totalBookings = await _context.Bookings.CountAsync();
            var totalRevenue = await _context.Bookings
                .Where(b => b.Status == BookingStatus.Confirmed || b.Status == BookingStatus.Completed)
                .SumAsync(b => b.TotalAmount);

            return new DashboardStatsDto
            {
                TotalUsers = totalUsers,
                TotalVendors = totalVendors,
                TotalListings = totalListings,
                TotalBookings = totalBookings,
                TotalRevenue = totalRevenue
            };
        }
    }
}
