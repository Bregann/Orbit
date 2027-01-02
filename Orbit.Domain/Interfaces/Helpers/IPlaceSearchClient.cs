using Orbit.Domain.DTOs.Places;

namespace Orbit.Domain.Interfaces.Helpers
{
    public interface IPlaceSearchClient
    {
        Task<SearchPlacesDto> SearchPlaces(string query);

        /// <summary>The town or area at some coordinates. No results if nothing is there, such as at sea.</summary>
        Task<SearchPlacesDto> LookUpPlace(double latitude, double longitude);
    }
}
