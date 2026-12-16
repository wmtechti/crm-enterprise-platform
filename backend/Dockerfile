FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy csproj files first for layer caching
COPY Crm.Api/Crm.Api.csproj Crm.Api/
COPY Crm.Core/Crm.Core.csproj Crm.Core/
COPY Crm.Infrastructure/Crm.Infrastructure.csproj Crm.Infrastructure/
COPY Crm.Tests/Crm.Tests.csproj Crm.Tests/

RUN dotnet restore Crm.Api/Crm.Api.csproj

COPY . .

RUN dotnet publish Crm.Api/Crm.Api.csproj \
    -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .

ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080

ENTRYPOINT ["dotnet", "Crm.Api.dll"]
