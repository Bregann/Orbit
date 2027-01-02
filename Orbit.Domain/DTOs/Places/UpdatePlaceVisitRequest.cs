namespace Orbit.Domain.DTOs.Places
{
    public class UpdatePlaceVisitRequest : AddPlaceVisitRequest
    {
        public required int Id { get; set; }
    }
}
