using Moq;
using Orbit.Domain.DTOs.Finance.Banking;
using Orbit.Domain.Enums;
using Orbit.Domain.Services.Finance;
using Orbit.Tests.Infrastructure;

namespace Orbit.Tests.Services.Finance
{
    [TestFixture]
    public class GoCardlessServiceIntegrationTests : DatabaseIntegrationTestBase
    {
        [TestCase("https://orbit.example.com/gocardless-callback", false, "https://orbit.example.com/gocardless-callback")]
        [TestCase("https://orbit.example.com/gocardless-callback", true, "https://orbit.example.com/gocardless-callback/app")]
        [TestCase("https://orbit.example.com/gocardless-success", false, "https://orbit.example.com/gocardless-callback")]
        [TestCase("https://orbit.example.com", true, "https://orbit.example.com/gocardless-callback/app")]
        public async Task InitiateConnection_ShouldReturnToAnExistingCallbackPage(string setting, bool isMobile, string expected)
        {
            var bankApi = Infrastructure.MockFactory.CreateBankApiHelper();
            var settings = Infrastructure.MockFactory.CreateEnvironmentalSettingHelper();
            settings.Setup(x => x.GetEnvironmentalSettingValue(EnvironmentalSettingEnum.GoCardlessRedirectUri)).Returns(setting);
            bankApi.Setup(x => x.GetGoCardlessBankingDataAccessToken()).ReturnsAsync("token");
            bankApi.Setup(x => x.CreateEndUserAgreement("token", "BANK", It.IsAny<int>()))
                .ReturnsAsync(new GoCardlessAgreementResponse { Id = "agreement" });
            bankApi.Setup(x => x.CreateRequisition("token", "agreement", "BANK", It.IsAny<string>()))
                .ReturnsAsync(new GoCardlessRequisitionResponse { Id = "req", Link = "https://bank.example.com" });

            var service = new GoCardlessService(bankApi.Object, settings.Object, Infrastructure.MockFactory.CreateCommsSenderClient().Object, DbContext);

            var result = await service.InitiateConnection("BANK", isMobile);

            Assert.That(result.RequisitionId, Is.EqualTo("req"));
            bankApi.Verify(x => x.CreateRequisition("token", "agreement", "BANK", expected), Times.Once);
        }
    }
}
