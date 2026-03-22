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
                .Select(user => new UserAdminDto
                {
                    UserId = user.UserId,
                    FullName = user.FullName ?? string.Empty,
                    Email = user.Email ?? string.Empty,
                    PhoneNumber = user.PhoneNumber ?? string.Empty,
                    Role = user.Role ?? string.Empty,
                    CreatedAt = user.CreatedAt,
                    IsActive = user.IsActive
                })
                .ToListAsync();
        }

        public async Task<bool> DeleteUserAsync(int userId)
        {
            var userToRemove = await _context.Users.FindAsync(userId);
            if (userToRemove == null) 
            {
                return false;
            }

            _context.Users.Remove(userToRemove);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> UpdateUserStatusAsync(int userId, bool isActive)
        {
            var targetUser = await _context.Users.FindAsync(userId);
            if (targetUser == null) 
            {
                return false;
            }

            targetUser.IsActive = isActive;
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<IEnumerable<ListingAdminDto>> GetAllListingsAsync()
        {
            return await _context.Listings
                .AsNoTracking()
                .Include(l => l.SubCategory)
                .Select(listing => new ListingAdminDto
                {
                    ListingId = listing.Id,
                    Title = listing.Title ?? string.Empty,
                    SubCategory = listing.SubCategory != null ? listing.SubCategory.Name : string.Empty,
                    BasePrice = listing.BasePrice,
                    Status = listing.Status.ToString() ?? string.Empty,
                    VendorName = listing.Vendor != null ? (listing.Vendor.FullName ?? string.Empty) : string.Empty,
                    VendorEmail = listing.Vendor != null ? (listing.Vendor.Email ?? string.Empty) : string.Empty,
                    CreatedAt = listing.CreatedAt
                })
                .ToListAsync();
        }

        public async Task<bool> DeleteListingAsync(int listingId)
        {
            var listingToDelete = await _context.Listings.FindAsync(listingId);
            if (listingToDelete == null) 
            {
                return false;
            }

            _context.Listings.Remove(listingToDelete);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<IEnumerable<BookingAdminDto>> GetAllBookingsAsync()
        {
            return await _context.Bookings
                .AsNoTracking()
                .Include(b => b.Customer)
                .Include(b => b.Space)
                .Select(booking => new BookingAdminDto
                {
                    BookingId = booking.BookingId,
                    CustomerName = booking.Customer != null ? (booking.Customer.FullName ?? string.Empty) : string.Empty,
                    CustomerEmail = booking.Customer != null ? (booking.Customer.Email ?? string.Empty) : string.Empty,
                    ListingTitle = booking.Space != null ? (booking.Space.Title ?? string.Empty) : string.Empty,
                    MoveInDate = booking.MoveInDate,
                    Status = booking.Status.ToString() ?? string.Empty,
                    CreatedAt = booking.CreatedAt
                })
                .ToListAsync();
        }

        public async Task<bool> CancelBookingAsync(int bookingId)
        {
            var bookingRecord = await _context.Bookings.FindAsync(bookingId);
            if (bookingRecord == null) 
            {
                return false;
            }

            // TODO: In a real-world scenario, we should prioritize soft-deletes (status = Cancelled)
            // instead of hard-deleting the record from the database.
            _context.Bookings.Remove(bookingRecord); 
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> UpdateUserAsync(int userId, UserAdminDto updatedUserData)
        {
            var existingUser = await _context.Users.FindAsync(userId);
            if (existingUser == null) return false;

            existingUser.FullName = updatedUserData.FullName;
            existingUser.Email = updatedUserData.Email;
            existingUser.PhoneNumber = updatedUserData.PhoneNumber;
            existingUser.Role = updatedUserData.Role;
            existingUser.IsActive = updatedUserData.IsActive;

            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<IEnumerable<UserAdminDto>> GetAllVendorsAsync()
        {
            return await _context.Users
                .AsNoTracking()
                .Where(u => u.Role == "Vendor")
                .Select(vendor => new UserAdminDto
                {
                    UserId = vendor.UserId,
                    FullName = vendor.FullName,
                    Email = vendor.Email,
                    PhoneNumber = vendor.PhoneNumber,
                    Role = vendor.Role,
                    CreatedAt = vendor.CreatedAt,
                    IsActive = vendor.IsActive
                })
                .ToListAsync();
        }

        public async Task<bool> ApproveListingAsync(int listingId, bool shouldApprove)
        {
            var targetListing = await _context.Listings.FindAsync(listingId);
            if (targetListing == null) return false;

            targetListing.Status = shouldApprove ? SpaceStatus.Active : SpaceStatus.Rejected;
            await _context.SaveChangesAsync();
            return true;
        }

        /**
         * Compiles high-level metrics for the admin dashboard.
         */
        public async Task<DashboardStatsDto> GetDashboardStatsAsync()
        {
            var userCount = await _context.Users.CountAsync();
            var vendorCount = await _context.Users.CountAsync(u => u.Role == "Vendor");
            var listingCount = await _context.Listings.CountAsync();
            var bookingCount = await _context.Bookings.CountAsync();
            
            // Revenue only includes finalized or active bookings
            var totalProjectedRevenue = await _context.Bookings
                .Where(b => b.Status == BookingStatus.Confirmed || b.Status == BookingStatus.Completed)
                .SumAsync(b => b.TotalAmount);

            return new DashboardStatsDto
            {
                TotalUsers = userCount,
                TotalVendors = vendorCount,
                TotalListings = listingCount,
                TotalBookings = bookingCount,
                TotalRevenue = totalProjectedRevenue
            };
        }
    }
}
