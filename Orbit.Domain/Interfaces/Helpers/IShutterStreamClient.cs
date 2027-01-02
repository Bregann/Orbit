using Orbit.Domain.DTOs.Places;

namespace Orbit.Domain.Interfaces.Helpers
{
    public interface IShutterStreamClient
    {
        /// <summary>The public albums. Never throws: a failure is logged and comes back as unavailable.</summary>
        Task<GetShutterStreamAlbumsDto> GetAlbums();
    }
}
