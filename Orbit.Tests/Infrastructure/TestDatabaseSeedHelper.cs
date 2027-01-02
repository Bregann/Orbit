using Microsoft.AspNetCore.Identity;
using Orbit.Domain.Database.Context;
using Orbit.Domain.Database.Models;
using Task = System.Threading.Tasks.Task;

namespace Orbit.Tests.Infrastructure
{
    public class TestDatabaseSeedHelper
    {
        private static readonly PasswordHasher<User> _passwordHasher = new();

        public static async Task<User> SeedTestUser(AppDbContext context, string username = "testuser", string password = "test123!")
        {
            var user = new User
            {
                Username = username,
                FirstName = "Test",
                Email = $"{username}@test.com",
                PasswordHash = _passwordHasher.HashPassword(new User(), password)
            };

            context.Users.Add(user);
            await context.SaveChangesAsync();
            return user;
        }

        public static async Task SeedTestPots(AppDbContext context)
        {
            await context.SpendingPots.AddRangeAsync(new List<SpendingPot>
            {
                new SpendingPot
                {
                    PotName = "Test General",
                    AmountToAdd = 100,
                    PotAmountLeft = 50,
                    PotAmountSpent = 50,
                    RolloverDefaultChecked = true
                },
                new SpendingPot
                {
                    PotName = "Test Savings",
                    AmountToAdd = 200,
                    PotAmountLeft = 200,
                    PotAmountSpent = 0,
                    RolloverDefaultChecked = false
                },
                new SpendingPot
                {
                    PotName = "Test Entertainment",
                    AmountToAdd = 150,
                    PotAmountLeft = 100,
                    PotAmountSpent = 50,
                    RolloverDefaultChecked = true
                }
            });

            await context.SavingsPots.AddRangeAsync(new List<SavingsPot>
            {
                new SavingsPot
                {
                    PotName = "Test Emergency Fund",
                    PotAmount = 5000,
                    AmountToAdd = 500
                }
            });

            await context.SaveChangesAsync();
        }

        public static async Task SeedTestTransactions(AppDbContext context, int count = 5)
        {
            var transactions = new List<Transactions>();
            var baseDate = DateTime.UtcNow.Date;

            for (int i = 0; i < count; i++)
            {
                transactions.Add(new Transactions
                {
                    Id = $"test-txn-{i + 1:D4}",
                    TransactionAmount = (i + 1) * 1000,
                    MerchantName = $"Test Merchant {i + 1}",
                    TransactionDate = baseDate.AddDays(-i),
                    Processed = i % 2 == 0,
                    PotId = i % 2 == 0 ? 1 : null
                });
            }

            context.Transactions.AddRange(transactions);
            await context.SaveChangesAsync();
        }

        public static async Task SeedTestSubscriptions(AppDbContext context)
        {
            await context.Subscriptions.AddRangeAsync(new List<Subscription>
            {
                new Subscription
                {
                    SubscriptionName = "Test Netflix",
                    SubscriptionAmount = 1499,
                    BillingDay = 15,
                    SubscriptionMonthlyAmount = 1499,
                    BillingFrequency = Orbit.Domain.Enums.SubscriptionBillingFrequencyType.Monthly
                },
                new Subscription
                {
                    SubscriptionName = "Test Annual Service",
                    SubscriptionAmount = 12000,
                    BillingDay = 1,
                    BillingMonth = 1,
                    SubscriptionMonthlyAmount = 1000,
                    BillingFrequency = Orbit.Domain.Enums.SubscriptionBillingFrequencyType.Yearly
                }
            });

            await context.SaveChangesAsync();
        }

        public static async Task SeedTestTasks(AppDbContext context)
        {
            await context.TaskCategories.AddRangeAsync(new List<TaskCategory>
            {
                new TaskCategory { Name = "Test Work" },
                new TaskCategory { Name = "Test Personal" }
            });

            await context.SaveChangesAsync();

            await context.Tasks.AddRangeAsync(new List<Domain.Database.Models.Task>
            {
                new Domain.Database.Models.Task
                {
                    Name = "Test Task 1",
                    Description = "Test Description 1",
                    Priority = Orbit.Domain.Enums.TaskPriorityType.High,
                    TaskCategoryId = 1,
                    DueDate = DateTime.UtcNow.AddDays(3),
                    CreatedAt = DateTime.UtcNow
                },
                new Domain.Database.Models.Task
                {
                    Name = "Test Task 2",
                    Description = "Test Description 2",
                    Priority = Orbit.Domain.Enums.TaskPriorityType.Medium,
                    TaskCategoryId = 2,
                    CompletedAt = DateTime.UtcNow,
                    CreatedAt = DateTime.UtcNow.AddDays(-1)
                }
            });

            await context.SaveChangesAsync();
        }

        public static async Task SeedTestCalendarData(AppDbContext context)
        {
            await context.CalendarEventTypes.AddRangeAsync(new List<CalendarEventType>
            {
                new CalendarEventType
                {
                    EventTypeName = "Test Work",
                    HexColourCode = "#FF0000"
                },
                new CalendarEventType
                {
                    EventTypeName = "Test Personal",
                    HexColourCode = "#00FF00"
                }
            });

            await context.SaveChangesAsync();

            await context.CalendarEvents.AddRangeAsync(new List<CalendarEvent>
            {
                new CalendarEvent
                {
                    EventName = "Test Meeting",
                    EventLocation = "Test Location",
                    Description = "Test meeting description",
                    StartTime = DateTime.UtcNow.AddDays(1),
                    EndTime = DateTime.UtcNow.AddDays(1).AddHours(1),
                    IsAllDay = false,
                    CalendarEventTypeId = 1
                }
            });

            await context.SaveChangesAsync();
        }

        public static async Task SeedTestDocuments(AppDbContext context)
        {
            await context.DocumentCategories.AddRangeAsync(new List<DocumentCategory>
            {
                new DocumentCategory { CategoryName = "Test Category 1" },
                new DocumentCategory { CategoryName = "Test Category 2" }
            });

            await context.SaveChangesAsync();

            await context.Documents.AddRangeAsync(new List<Document>
            {
                new Document
                {
                    DocumentName = "Test Document 1",
                    DocumentPath = "test/path/document1.pdf",
                    DocumentType = "application/pdf",
                    DocumentCategoryId = 1,
                    UploadedAt = DateTime.UtcNow.AddDays(-5)
                },
                new Document
                {
                    DocumentName = "Test Document 2",
                    DocumentPath = "test/path/document2.pdf",
                    DocumentType = "application/pdf",
                    DocumentCategoryId = 2,
                    UploadedAt = DateTime.UtcNow.AddDays(-3)
                }
            });

            await context.SaveChangesAsync();
        }

        public static async Task SeedTestAssets(AppDbContext context)
        {
            await context.AssetCategories.AddRangeAsync(new List<AssetCategory>
            {
                new AssetCategory { CategoryName = "Test Electronics" },
                new AssetCategory { CategoryName = "Test Furniture" }
            });

            await context.SaveChangesAsync();

            await context.Assets.AddRangeAsync(new List<Asset>
            {
                new Asset
                {
                    AssetName = "Test Laptop",
                    Brand = "Test Brand",
                    Model = "Test Model X",
                    SerialNumber = "SN123456",
                    PurchaseDate = DateTime.UtcNow.AddMonths(-6),
                    PurchasePrice = 1200.00m,
                    Location = "Test Office",
                    WarrantyExpirationDate = DateTime.UtcNow.AddMonths(18),
                    Notes = "Test laptop for development",
                    Status = "Active",
                    AssetCategoryId = 1,
                    CreatedAt = DateTime.UtcNow.AddMonths(-6),
                    LastUpdatedAt = DateTime.UtcNow.AddMonths(-6)
                },
                new Asset
                {
                    AssetName = "Test Monitor",
                    Brand = "Test Display Co",
                    Model = "Monitor Pro",
                    SerialNumber = "MON789012",
                    PurchaseDate = DateTime.UtcNow.AddYears(-1),
                    PurchasePrice = 450.00m,
                    Location = "Test Office",
                    WarrantyExpirationDate = DateTime.UtcNow.AddMonths(-6),
                    Notes = "27 inch display",
                    Status = "Active",
                    AssetCategoryId = 1,
                    CreatedAt = DateTime.UtcNow.AddYears(-1),
                    LastUpdatedAt = DateTime.UtcNow.AddYears(-1)
                },
                new Asset
                {
                    AssetName = "Test Desk",
                    Brand = "Test Furniture Inc",
                    Model = "Standing Desk Pro",
                    SerialNumber = "DESK345678",
                    PurchaseDate = DateTime.UtcNow.AddYears(-2),
                    PurchasePrice = 800.00m,
                    Location = "Test Office",
                    Notes = "Height adjustable desk",
                    Status = "Active",
                    AssetCategoryId = 2,
                    CreatedAt = DateTime.UtcNow.AddYears(-2),
                    LastUpdatedAt = DateTime.UtcNow.AddYears(-2)
                }
            });

            await context.SaveChangesAsync();
        }

        public static async Task SeedTestHistoricData(AppDbContext context)
        {
            var historicMonth = new HistoricMonthlyData
            {
                StartDate = DateTime.UtcNow.AddMonths(-1),
                EndDate = DateTime.UtcNow.AddDays(-1),
                MonthlyIncome = 300000, // �3000
                AmountSpent = 150000, // �1500
                AmountSaved = 50000, // �500
                AmountLeftOver = 100000, // �1000
                SubscriptionCostAmount = 5000 // �50
            };

            await context.HistoricData.AddAsync(historicMonth);
            await context.SaveChangesAsync();

            // Add historic spending pot data for the completed month
            await context.HistoricSpendingPotData.AddRangeAsync(new List<HistoricSpendingPotData>
            {
                new HistoricSpendingPotData
                {
                    PotId = 1,
                    HistoricMonthlyDataId = historicMonth.Id,
                    PotAmount = 100m,
                    PotAmountSpent = 50m,
                    PotAmountLeft = 50m
                },
                new HistoricSpendingPotData
                {
                    PotId = 2,
                    HistoricMonthlyDataId = historicMonth.Id,
                    PotAmount = 200m,
                    PotAmountSpent = 100m,
                    PotAmountLeft = 100m
                }
            });

            await context.SaveChangesAsync();

            // Add current month (no end date)
            var currentMonth = new HistoricMonthlyData
            {
                StartDate = DateTime.UtcNow.Date.AddDays(-DateTime.UtcNow.Day + 1),
                EndDate = null,
                MonthlyIncome = 300000,
                AmountSpent = 0,
                AmountSaved = 50000,
                AmountLeftOver = 0,
                SubscriptionCostAmount = 5000
            };

            await context.HistoricData.AddAsync(currentMonth);
            await context.SaveChangesAsync();
        }

        public static async Task SeedTestAutomaticTransactions(AppDbContext context)
        {
            await context.AutomaticTransactions.AddRangeAsync(new List<AutomaticTransaction>
            {
                new AutomaticTransaction
                {
                    MerchantName = "Netflix",
                    PotId = 1
                },
                new AutomaticTransaction
                {
                    MerchantName = "Spotify",
                    PotId = 1
                }
            });

            await context.SaveChangesAsync();
        }

        public static async Task SeedTestJournalEntries(AppDbContext context)
        {
            await context.JournalEntries.AddRangeAsync(new List<JournalEntry>
            {
                new JournalEntry
                {
                    Title = "Test Entry 1",
                    Content = "This is a test journal entry content",
                    CreatedAt = DateTime.UtcNow.AddDays(-5),
                    Mood = Orbit.Domain.Enums.JournalMoodEnum.Good
                },
                new JournalEntry
                {
                    Title = "Test Entry 2",
                    Content = "Another test journal entry",
                    CreatedAt = DateTime.UtcNow.AddDays(-3),
                    Mood = Orbit.Domain.Enums.JournalMoodEnum.Great
                },
                new JournalEntry
                {
                    Title = "Test Entry 3",
                    Content = "A neutral mood entry",
                    CreatedAt = DateTime.UtcNow.AddDays(-1),
                    Mood = Orbit.Domain.Enums.JournalMoodEnum.Neutral
                }
            });

            await context.SaveChangesAsync();
        }

        public static async Task SeedTestMoodTrackerEntries(AppDbContext context)
        {
            await context.MoodTrackerEntries.AddRangeAsync(new List<MoodTrackerEntry>
            {
                new MoodTrackerEntry
                {
                    MoodType = Orbit.Domain.Enums.MoodTrackerEnum.Good,
                    DateRecorded = DateTime.UtcNow.AddDays(-5)
                },
                new MoodTrackerEntry
                {
                    MoodType = Orbit.Domain.Enums.MoodTrackerEnum.Excellent,
                    DateRecorded = DateTime.UtcNow.AddDays(-4)
                },
                new MoodTrackerEntry
                {
                    MoodType = Orbit.Domain.Enums.MoodTrackerEnum.Neutral,
                    DateRecorded = DateTime.UtcNow.AddDays(-3)
                }
            });

            await context.SaveChangesAsync();
        }

        public static async Task SeedTestMoodTrackerEntry(AppDbContext context, Domain.Enums.MoodTrackerEnum mood, DateTime date)
        {
            await context.MoodTrackerEntries.AddAsync(new MoodTrackerEntry
            {
                MoodType = mood,
                DateRecorded = DateTime.SpecifyKind(date, DateTimeKind.Utc)
            });

            await context.SaveChangesAsync();
        }

        public static async Task SeedTestMoodTrackerEntriesForYear(AppDbContext context, int year, int count = 12)
        {
            var entries = new List<MoodTrackerEntry>();
            var moods = new[] {
                Orbit.Domain.Enums.MoodTrackerEnum.Excellent,
                Orbit.Domain.Enums.MoodTrackerEnum.Good,
                Orbit.Domain.Enums.MoodTrackerEnum.Neutral,
                Orbit.Domain.Enums.MoodTrackerEnum.Low,
                Orbit.Domain.Enums.MoodTrackerEnum.Difficult
            };

            for (int i = 0; i < count; i++)
            {
                var month = (i % 12) + 1;
                var day = 15; // Middle of the month
                var mood = moods[i % moods.Length];

                entries.Add(new MoodTrackerEntry
                {
                    MoodType = mood,
                    DateRecorded = new DateTime(year, month, day, 0, 0, 0, DateTimeKind.Utc)
                });
            }

            await context.MoodTrackerEntries.AddRangeAsync(entries);
            await context.SaveChangesAsync();
        }

        public static async Task SeedTestMoodTrackerEntriesForMultipleYears(AppDbContext context, params int[] years)
        {
            foreach (var year in years)
            {
                await SeedTestMoodTrackerEntriesForYear(context, year, 3); // 3 entries per year
            }
        }

        public static async Task SeedTestNotes(AppDbContext context)
        {
            await context.NoteFolders.AddRangeAsync(new List<NoteFolder>
            {
                new NoteFolder
                {
                    FolderName = "Test Work",
                    FolderIcon = "??"
                },
                new NoteFolder
                {
                    FolderName = "Test Personal",
                    FolderIcon = "??"
                }
            });

            await context.SaveChangesAsync();

            await context.NotePages.AddRangeAsync(new List<NotePage>
            {
                new NotePage
                {
                    Title = "Test Note 1",
                    Content = "<p>This is test note 1 content</p>",
                    CreatedAt = DateTime.UtcNow.AddDays(-5),
                    IsFavourite = true,
                    FolderId = 1
                },
                new NotePage
                {
                    Title = "Test Note 2",
                    Content = "<p>This is test note 2 content</p>",
                    CreatedAt = DateTime.UtcNow.AddDays(-3),
                    IsFavourite = false,
                    FolderId = 1
                },
                new NotePage
                {
                    Title = "Test Note 3",
                    Content = "<p>This is test note 3 content</p>",
                    CreatedAt = DateTime.UtcNow.AddDays(-1),
                    IsFavourite = false,
                    FolderId = null
                }
            });

            await context.SaveChangesAsync();
        }

        public static async Task SeedTestShoppingData(AppDbContext context)
        {
            await context.ShoppingListItems.AddRangeAsync(new List<ShoppingListItem>
            {
                new ShoppingListItem
                {
                    Name = "Milk",
                    AddedAt = DateTime.UtcNow.AddDays(-2),
                    IsPurchased = false
                },
                new ShoppingListItem
                {
                    Name = "Bread",
                    AddedAt = DateTime.UtcNow.AddDays(-1),
                    IsPurchased = false
                },
                new ShoppingListItem
                {
                    Name = "Eggs",
                    AddedAt = DateTime.UtcNow.AddHours(-6),
                    IsPurchased = true
                },
                new ShoppingListItem
                {
                    Name = "Butter",
                    AddedAt = DateTime.UtcNow.AddHours(-3),
                    IsPurchased = true
                }
            });

            await context.ShoppingListQuickAddItems.AddRangeAsync(new List<ShoppingListQuickAddItem>
            {
                new ShoppingListQuickAddItem { Name = "Milk" },
                new ShoppingListQuickAddItem { Name = "Bread" },
                new ShoppingListQuickAddItem { Name = "Eggs" }
            });

            await context.SaveChangesAsync();
        }

        public static async Task SeedTestMealPlannerData(AppDbContext context)
        {
            await context.Recipes.AddRangeAsync(new List<Recipe>
            {
                new Recipe
                {
                    Name = "Spaghetti Bolognese",
                    Description = "Classic Italian pasta dish",
                    Ingredients = new List<RecipeIngredient>
                    {
                        new() { Name = "Spaghetti", Quantity = "400g" },
                        new() { Name = "Minced beef", Quantity = "500g" },
                        new() { Name = "Tomato sauce", Quantity = "1 jar" },
                        new() { Name = "Onion", Quantity = "1" },
                        new() { Name = "Garlic", Quantity = "2 cloves" }
                    },
                    Steps = new List<RecipeStep>
                    {
                        new() { StepNumber = 1, Instruction = "Cook pasta" },
                        new() { StepNumber = 2, Instruction = "Brown mince" },
                        new() { StepNumber = 3, Instruction = "Add sauce" },
                        new() { StepNumber = 4, Instruction = "Combine" }
                    },
                    PrepTimeMinutes = 10,
                    CookTimeMinutes = 30,
                    Servings = 4,
                    CreatedAt = DateTime.UtcNow.AddDays(-10)
                },
                new Recipe
                {
                    Name = "Chicken Stir Fry",
                    Description = "Quick and healthy stir fry",
                    Ingredients = new List<RecipeIngredient>
                    {
                        new() { Name = "Chicken breast", Quantity = "2" },
                        new() { Name = "Mixed vegetables", Quantity = "300g" },
                        new() { Name = "Soy sauce", Quantity = "2 tbsp" },
                        new() { Name = "Rice", Quantity = "200g" }
                    },
                    Steps = new List<RecipeStep>
                    {
                        new() { StepNumber = 1, Instruction = "Cook rice" },
                        new() { StepNumber = 2, Instruction = "Stir fry chicken" },
                        new() { StepNumber = 3, Instruction = "Add veg" },
                        new() { StepNumber = 4, Instruction = "Season" }
                    },
                    PrepTimeMinutes = 15,
                    CookTimeMinutes = 20,
                    Servings = 2,
                    CreatedAt = DateTime.UtcNow.AddDays(-5)
                },
                new Recipe
                {
                    Name = "Cheese Omelette",
                    Description = "Simple breakfast omelette",
                    Ingredients = new List<RecipeIngredient>
                    {
                        new() { Name = "Eggs", Quantity = "3" },
                        new() { Name = "Cheese", Quantity = "50g" },
                        new() { Name = "Butter", Quantity = "10g" },
                        new() { Name = "Salt" },
                        new() { Name = "Pepper" }
                    },
                    Steps = new List<RecipeStep>
                    {
                        new() { StepNumber = 1, Instruction = "Beat eggs" },
                        new() { StepNumber = 2, Instruction = "Melt butter" },
                        new() { StepNumber = 3, Instruction = "Pour eggs" },
                        new() { StepNumber = 4, Instruction = "Add cheese" },
                        new() { StepNumber = 5, Instruction = "Fold" }
                    },
                    PrepTimeMinutes = 5,
                    CookTimeMinutes = 5,
                    Servings = 1,
                    CreatedAt = DateTime.UtcNow.AddDays(-3)
                }
            });

            await context.SaveChangesAsync();

            var recipes = context.Recipes.ToList();

            await context.MealPlanEntries.AddRangeAsync(new List<MealPlanEntry>
            {
                new MealPlanEntry
                {
                    Date = DateTime.UtcNow.Date,
                    MealType = "Dinner",
                    RecipeId = recipes[0].Id
                },
                new MealPlanEntry
                {
                    Date = DateTime.UtcNow.Date.AddDays(1),
                    MealType = "Lunch",
                    RecipeId = recipes[1].Id
                }
            });

            await context.RecipeCookHistory.AddRangeAsync(new List<RecipeCookHistory>
            {
                new RecipeCookHistory
                {
                    RecipeId = recipes[0].Id,
                    CookedAt = DateTime.UtcNow.AddDays(-7)
                },
                new RecipeCookHistory
                {
                    RecipeId = recipes[0].Id,
                    CookedAt = DateTime.UtcNow.AddDays(-3)
                },
                new RecipeCookHistory
                {
                    RecipeId = recipes[1].Id,
                    CookedAt = DateTime.UtcNow.AddDays(-2)
                }
            });

            await context.SaveChangesAsync();
        }

        public static async Task SeedTestChores(AppDbContext context)
        {
            await context.Chores.AddRangeAsync(new List<Chore>
            {
                new Chore
                {
                    Name = "Hoover Living Room",
                    Description = "Vacuum the living room carpet and under furniture",
                    Frequency = Orbit.Domain.Enums.ChoreFrequencyType.Weekly,
                    NextDueDate = DateTime.UtcNow.AddDays(3),
                    CreatedAt = DateTime.UtcNow.AddDays(-10)
                },
                new Chore
                {
                    Name = "Clean Bathroom",
                    Description = "Deep clean the bathroom including shower, toilet, and sink",
                    Frequency = Orbit.Domain.Enums.ChoreFrequencyType.Weekly,
                    NextDueDate = DateTime.UtcNow.AddDays(1),
                    LastCompletedAt = DateTime.UtcNow.AddDays(-6),
                    CreatedAt = DateTime.UtcNow.AddDays(-30)
                },
                new Chore
                {
                    Name = "Deep Clean Kitchen",
                    Description = "Clean oven, degrease surfaces, mop floor, clean fridge",
                    Frequency = Orbit.Domain.Enums.ChoreFrequencyType.Monthly,
                    NextDueDate = DateTime.UtcNow.AddDays(5),
                    LastCompletedAt = DateTime.UtcNow.AddDays(-25),
                    CreatedAt = DateTime.UtcNow.AddDays(-60)
                }
            });

            await context.SaveChangesAsync();
        }

        public static async Task SeedTestPlaceVisits(AppDbContext context)
        {
            await context.PlaceVisits.AddRangeAsync(new List<PlaceVisit>
            {
                new PlaceVisit
                {
                    PlaceName = "Barcelona",
                    Country = "Spain",
                    Latitude = 41.3829,
                    Longitude = 2.1774,
                    VisitYear = 2017,
                    CreatedAt = DateTime.UtcNow
                },
                new PlaceVisit
                {
                    PlaceName = "Keswick",
                    Country = "United Kingdom",
                    Latitude = 54.6013,
                    Longitude = -3.1347,
                    VisitYear = 2026,
                    StartDate = new DateTime(2026, 5, 3, 0, 0, 0, DateTimeKind.Utc),
                    EndDate = new DateTime(2026, 5, 6, 0, 0, 0, DateTimeKind.Utc),
                    Notes = "Went for the walking",
                    ShutterStreamAlbumId = 12,
                    CreatedAt = DateTime.UtcNow
                },
                new PlaceVisit
                {
                    PlaceName = "Whitby",
                    Latitude = 54.4863,
                    Longitude = -0.6133,
                    VisitYear = 2026,
                    StartDate = new DateTime(2026, 8, 22, 0, 0, 0, DateTimeKind.Utc),
                    EndDate = new DateTime(2026, 8, 22, 0, 0, 0, DateTimeKind.Utc),
                    CreatedAt = DateTime.UtcNow
                }
            });

            await context.SaveChangesAsync();
        }

        public static async Task SeedMinimalData(AppDbContext context)
        {
            await SeedTestUser(context);
            await SeedTestPots(context);
            await SeedTestTransactions(context, 3);
        }

        public static async Task ClearAllData(AppDbContext context)
        {
            context.RemoveRange(context.Transactions);
            context.RemoveRange(context.HistoricSpendingPotData);
            context.RemoveRange(context.HistoricSavingsPotData);
            context.RemoveRange(context.HistoricData);
            context.RemoveRange(context.SpendingPots);
            context.RemoveRange(context.SavingsPots);
            context.RemoveRange(context.Subscriptions);
            context.RemoveRange(context.AutomaticTransactions);
            context.RemoveRange(context.Tasks);
            context.RemoveRange(context.TaskCategories);
            context.RemoveRange(context.CalendarEvents);
            context.RemoveRange(context.CalendarEventTypes);
            context.RemoveRange(context.CalendarEventExceptions);
            context.RemoveRange(context.Documents);
            context.RemoveRange(context.DocumentCategories);
            context.RemoveRange(context.Assets);
            context.RemoveRange(context.AssetCategories);
            context.RemoveRange(context.ShoppingListItems);
            context.RemoveRange(context.ShoppingListQuickAddItems);
            context.RemoveRange(context.RecipeCookHistory);
            context.RemoveRange(context.MealPlanEntries);
            context.RemoveRange(context.Recipes);
            context.RemoveRange(context.JournalEntries);
            context.RemoveRange(context.PlaceVisits);
            context.RemoveRange(context.NotePages);
            context.RemoveRange(context.NoteFolders);
            context.RemoveRange(context.UserRefreshTokens);
            context.RemoveRange(context.Users);
            context.RemoveRange(context.EnvironmentalSettings);
            await context.SaveChangesAsync();
        }
    }
}
