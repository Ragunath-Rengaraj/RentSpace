using AutoMapper;
using RentalBookingSystem.API.DTOs;
using RentalBookingSystem.API.Models;

namespace RentalBookingSystem.API.Profiles
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            // Category Mappings
            CreateMap<Category, CategoryDto>();
            CreateMap<SubCategory, SubCategoryDto>();

            // Listing Mappings
            CreateMap<Listing, ListingDto>()
                .ForMember(dest => dest.VendorName, opt => opt.MapFrom(src => src.Vendor != null ? src.Vendor.FullName : string.Empty))
                .ForMember(dest => dest.VendorPhone, opt => opt.MapFrom(src => src.Vendor != null ? src.Vendor.PhoneNumber : string.Empty))
                .ForMember(dest => dest.SubCategoryName, opt => opt.MapFrom(src => src.SubCategory != null ? src.SubCategory.Name : string.Empty))
                .ForMember(dest => dest.PricingUnit, opt => opt.MapFrom(src => src.SubCategory != null ? src.SubCategory.PricingUnit : string.Empty))
                .ForMember(dest => dest.Amenities, opt => opt.MapFrom(src => src.Amenities.Select(a => a.AmenityName).ToList()))
                .ForMember(dest => dest.AverageRating, opt => opt.MapFrom(src => src.Reviews.Any() ? src.Reviews.Average(r => r.Rating) : 0))
                .ForMember(dest => dest.ReviewCount, opt => opt.MapFrom(src => src.Reviews.Count));

            CreateMap<SpaceImage, SpaceImageDto>();
            CreateMap<CreateListingDto, Listing>();

            // Booking Mappings
            CreateMap<Booking, BookingDto>()
                .ForMember(dest => dest.ListingTitle, opt => opt.MapFrom(src => src.Space != null ? src.Space.Title : string.Empty))
                .ForMember(dest => dest.ListingCity, opt => opt.MapFrom(src => src.Space != null ? src.Space.City : string.Empty))
                .ForMember(dest => dest.CustomerName, opt => opt.MapFrom(src => src.Customer != null ? src.Customer.FullName : string.Empty))
                .ForMember(dest => dest.CustomerPhone, opt => opt.MapFrom(src => src.Customer != null ? src.Customer.PhoneNumber : string.Empty))
                .ForMember(dest => dest.VendorId, opt => opt.MapFrom(src => src.Space != null ? src.Space.VendorId : 0))
                .ForMember(dest => dest.VendorName, opt => opt.MapFrom(src => src.Space != null && src.Space.Vendor != null ? src.Space.Vendor.FullName : string.Empty))
                .ForMember(dest => dest.PricingUnit, opt => opt.MapFrom(src => src.Space != null && src.Space.SubCategory != null ? src.Space.SubCategory.PricingUnit : string.Empty))
                .ForMember(dest => dest.SubCategoryName, opt => opt.MapFrom(src => src.Space != null && src.Space.SubCategory != null ? src.Space.SubCategory.Name : string.Empty));

            // Review Mappings
            CreateMap<Review, ReviewDto>()
                .ForMember(dest => dest.CustomerName, opt => opt.MapFrom(src => src.Customer != null ? src.Customer.FullName : string.Empty));
            CreateMap<CreateReviewDto, Review>();
        }
    }
}
