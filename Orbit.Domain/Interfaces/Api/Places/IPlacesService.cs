using Orbit.Domain.DTOs.Places;

namespace Orbit.Domain.Interfaces.Api.Places
{
    public interface IPlacesService
    {
        Task<GetPlaceVisitsDto> GetPlaceVisits();
        Task<int> AddPlaceVisit(AddPlaceVisitRequest request);
        Task UpdatePlaceVisit(UpdatePlaceVisitRequest request);
        Task DeletePlaceVisit(int visitId);
    }
}
