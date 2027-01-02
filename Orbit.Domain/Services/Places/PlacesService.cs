using Microsoft.EntityFrameworkCore;
using Orbit.Domain.Database.Context;
using Orbit.Domain.Database.Models;
using Orbit.Domain.DTOs.Places;
using Orbit.Domain.Exceptions;
using Orbit.Domain.Helpers;
using Orbit.Domain.Interfaces.Api.Places;
using Serilog;
using Task = System.Threading.Tasks.Task;

namespace Orbit.Domain.Services.Places
{
    public class PlacesService(AppDbContext context) : IPlacesService
    {
        private const int EarliestYear = 1900;

        public async Task<GetPlaceVisitsDto> GetPlaceVisits()
        {
            var visits = await context.PlaceVisits
                .OrderByDescending(v => v.VisitYear)
                .ThenByDescending(v => v.StartDate.HasValue)
                .ThenByDescending(v => v.StartDate)
                .ThenBy(v => v.PlaceName)
                .Select(v => new PlaceVisitItem
                {
                    Id = v.Id,
                    PlaceName = v.PlaceName,
                    Country = v.Country,
                    Latitude = v.Latitude,
                    Longitude = v.Longitude,
                    VisitYear = v.VisitYear,
                    StartDate = v.StartDate,
                    EndDate = v.EndDate,
                    Notes = v.Notes,
                    ShutterStreamAlbumId = v.ShutterStreamAlbumId
                })
                .ToArrayAsync();

            foreach (var visit in visits.Where(v => v.ShutterStreamAlbumId != null))
            {
                visit.ShutterStreamAlbumUrl = ShutterStreamClient.GetAlbumUrl(visit.ShutterStreamAlbumId!.Value);
            }

            return new GetPlaceVisitsDto
            {
                Visits = visits
            };
        }

        public async Task<int> AddPlaceVisit(AddPlaceVisitRequest request)
        {
            Validate(request);

            var visit = new PlaceVisit
            {
                PlaceName = request.PlaceName.Trim(),
                Latitude = request.Latitude,
                Longitude = request.Longitude,
                VisitYear = GetVisitYear(request),
                CreatedAt = DateTime.UtcNow
            };

            ApplyDetails(visit, request);

            await context.PlaceVisits.AddAsync(visit);
            await context.SaveChangesAsync();

            Log.Information($"Added new place visit {visit.PlaceName} ({visit.Id})");

            return visit.Id;
        }

        public async Task UpdatePlaceVisit(UpdatePlaceVisitRequest request)
        {
            Validate(request);

            var visit = await context.PlaceVisits
                .FirstOrDefaultAsync(v => v.Id == request.Id) ?? throw new NotFoundException($"Place visit with ID {request.Id} not found.");

            visit.PlaceName = request.PlaceName.Trim();
            visit.Latitude = request.Latitude;
            visit.Longitude = request.Longitude;
            visit.VisitYear = GetVisitYear(request);
            ApplyDetails(visit, request);

            await context.SaveChangesAsync();

            Log.Information($"Updated place visit {visit.PlaceName} ({visit.Id})");
        }

        public async Task DeletePlaceVisit(int visitId)
        {
            var rowsAffected = await context.PlaceVisits
                .Where(v => v.Id == visitId)
                .ExecuteDeleteAsync();

            if (rowsAffected == 0)
            {
                throw new NotFoundException($"Place visit with ID {visitId} not found.");
            }

            Log.Information($"Deleted place visit {visitId}");
        }

        private static void ApplyDetails(PlaceVisit visit, AddPlaceVisitRequest request)
        {
            visit.Country = NullIfBlank(request.Country);
            visit.Notes = NullIfBlank(request.Notes);
            visit.ShutterStreamAlbumId = request.ShutterStreamAlbumId;
            visit.StartDate = ToUtcDate(request.StartDate);
            visit.EndDate = ToUtcDate(request.EndDate ?? request.StartDate);
        }

        private static int GetVisitYear(AddPlaceVisitRequest request) => request.StartDate?.Year ?? request.VisitYear!.Value;

        private static void Validate(AddPlaceVisitRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.PlaceName))
            {
                throw new BadRequestException("The place needs a name.");
            }

            if (request.Latitude is not (>= -90 and <= 90) || request.Longitude is not (>= -180 and <= 180))
            {
                throw new BadRequestException("The pin isn't anywhere on the map.");
            }

            if (request.StartDate == null && request.EndDate != null)
            {
                throw new BadRequestException("The visit has an end date but no start date.");
            }

            if (request.StartDate == null && request.VisitYear == null)
            {
                throw new BadRequestException("The visit needs a date or a year.");
            }

            if (request.EndDate < request.StartDate)
            {
                throw new BadRequestException("The visit can't end before it starts.");
            }

            if (GetVisitYear(request) < EarliestYear || GetVisitYear(request) > DateTime.UtcNow.Year + 1)
            {
                throw new BadRequestException($"The year must be between {EarliestYear} and {DateTime.UtcNow.Year + 1}.");
            }
        }

        private static string? NullIfBlank(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();

        // Visits are whole days, stored at UTC midnight like the calendar's all-day events
        private static DateTime? ToUtcDate(DateTime? date) => date != null ? DateTime.SpecifyKind(date.Value.Date, DateTimeKind.Utc) : null;
    }
}
