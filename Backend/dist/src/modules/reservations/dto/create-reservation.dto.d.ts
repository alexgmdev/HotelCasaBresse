export declare class CreateReservationDto {
    roomId: string;
    checkIn: string;
    checkOut: string;
    adults: number;
    childrenFree?: number;
    childrenPaid?: number;
    guestFirstName: string;
    guestLastName: string;
    guestEmail?: string;
    guestPhone?: string;
    guestPhonePrefix?: string;
    nationality?: string;
    documentType?: string;
    documentNumber?: string;
    notes?: string;
}
