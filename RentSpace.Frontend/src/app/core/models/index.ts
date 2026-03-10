export enum UserRole {
    Admin = 'Admin',
    Vendor = 'Vendor',
    Customer = 'Customer'
}

export interface User {
    userId: number;
    fullName: string;
    email: string;
    phoneNumber?: string;
    role: UserRole;
    isActive: boolean;
}

export interface AuthResponse {
    userId: number;
    fullName: string;
    email: string;
    role: UserRole;
    token: string;
}

export enum SpaceCategory {
    House = 'House',
    Apartment = 'Apartment',
    Office = 'Office',
    Warehouse = 'Warehouse',
    Shop = 'Shop'
}

export enum FurnishingStatus {
    Unfurnished = 'Unfurnished',
    SemiFurnished = 'SemiFurnished',
    FullyFurnished = 'FullyFurnished'
}

export enum SpaceStatus {
    Active = 'Active',
    Booked = 'Booked',
    Inactive = 'Inactive',
    Expired = 'Expired'
}

export interface SpaceImage {
    imageId: number;
    imageUrl: string;
    isPrimary: boolean;
}

export interface Space {
    spaceId: number;
    vendorId: number;
    vendorName: string;
    vendorPhone: string;
    title: string;
    description: string;
    category: SpaceCategory;
    rentAmount: number;
    primaryImageUrl?: string;
    depositAmount: number;
    address: string;
    city: string;
    state: string;
    pincode: string;
    latitude?: number;
    longitude?: number;
    availableFrom: string;
    availableUntil?: string;
    maxOccupants: number;
    areaSqFt: number;
    furnishing: FurnishingStatus;
    parkingAvailable: boolean;
    petFriendly: boolean;
    status: SpaceStatus;
    createdAt: string;
    updatedAt: string;
    images: SpaceImage[];
    amenities: string[];
    averageRating: number;
    reviewCount: number;
}

export enum BookingStatus {
    Pending = 'Pending',
    Confirmed = 'Confirmed',
    Cancelled = 'Cancelled',
    Completed = 'Completed'
}

export interface Booking {
    bookingId: number;
    spaceId: number;
    spaceTitle: string;
    spaceCity: string;
    customerId: number;
    customerName: string;
    customerPhone: string;
    vendorId: number;
    vendorName: string;
    bookingDate: string;
    moveInDate: string;
    moveOutDate?: string;
    totalAmount: number;
    status: BookingStatus;
    specialRequests?: string;
}

export interface Review {
    reviewId: number;
    spaceId: number;
    customerId: number;
    customerName: string;
    rating: number;
    comment: string;
    createdAt: string;
}
