using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Orbit.Domain.DTOs.Places;
using Orbit.Domain.Interfaces.Api.Places;
using Orbit.Domain.Interfaces.Helpers;

namespace Orbit.Core.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    [Authorize]
    public class PlacesController(IPlacesService placesService, IShutterStreamClient shutterStreamClient, IPlaceSearchClient placeSearchClient) : ControllerBase
    {
        [HttpGet]
        public async Task<GetPlaceVisitsDto> GetPlaceVisits()
        {
            return await placesService.GetPlaceVisits();
        }

        [HttpPost]
        public async Task<IActionResult> AddPlaceVisit([FromBody] AddPlaceVisitRequest request)
        {
            var newVisitId = await placesService.AddPlaceVisit(request);
            return Ok(newVisitId);
        }

        [HttpPut]
        public async Task<IActionResult> UpdatePlaceVisit([FromBody] UpdatePlaceVisitRequest request)
        {
            await placesService.UpdatePlaceVisit(request);
            return Ok();
        }

        [HttpDelete]
        public async Task<IActionResult> DeletePlaceVisit([FromQuery] int visitId)
        {
            await placesService.DeletePlaceVisit(visitId);
            return Ok();
        }

        [HttpGet]
        public async Task<GetShutterStreamAlbumsDto> GetShutterStreamAlbums()
        {
            return await shutterStreamClient.GetAlbums();
        }

        [HttpGet]
        public async Task<SearchPlacesDto> SearchPlaces([FromQuery] string query)
        {
            return await placeSearchClient.SearchPlaces(query);
        }

        [HttpGet]
        public async Task<SearchPlacesDto> LookUpPlace([FromQuery] double latitude, [FromQuery] double longitude)
        {
            return await placeSearchClient.LookUpPlace(latitude, longitude);
        }
    }
}
