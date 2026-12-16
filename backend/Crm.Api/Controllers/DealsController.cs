using System.Security.Claims;
using Crm.Core.DTOs;
using Crm.Core.Entities;
using Crm.Infrastructure.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Crm.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DealsController : ControllerBase
{
    private readonly IDealService _service;

    public DealsController(IDealService service) => _service = service;

    private Guid GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
            ?? User.FindFirst("sub")?.Value;
        return Guid.TryParse(userIdClaim, out var userId) ? userId : Guid.Empty;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<DealResponseDto>>> GetAll(
        [FromQuery] DealStage? stage = null,
        [FromQuery] Guid? companyId = null,
        [FromQuery] string? search = null)
    {
        var result = await _service.GetAllAsync(stage, companyId, search);
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<DealResponseDto>> GetById(Guid id)
    {
        var deal = await _service.GetByIdAsync(id);
        if (deal == null)
            return NotFound();
        return Ok(deal);
    }

    [HttpGet("stage/{stage}")]
    public async Task<ActionResult<IEnumerable<DealResponseDto>>> GetByStage(DealStage stage)
    {
        var deals = await _service.GetByStageAsync(stage);
        return Ok(deals);
    }

    [HttpPost]
    public async Task<ActionResult<DealResponseDto>> Create([FromBody] CreateDealDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Title))
            return BadRequest(new { message = "Title is required" });
        var deal = await _service.CreateAsync(dto, GetCurrentUserId());
        return CreatedAtAction(nameof(GetById), new { id = deal.Id }, deal);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<DealResponseDto>> Update(Guid id, [FromBody] UpdateDealDto dto)
    {
        var deal = await _service.UpdateAsync(id, dto);
        if (deal == null)
            return NotFound();
        return Ok(deal);
    }

    [HttpPatch("{id:guid}/stage")]
    public async Task<ActionResult<DealResponseDto>> UpdateStage(Guid id, [FromBody] UpdateDealStageDto dto)
    {
        var deal = await _service.UpdateStageAsync(id, dto.Stage);
        if (deal == null)
            return NotFound();
        return Ok(deal);
    }

    [HttpDelete("{id:guid}")]
    public async Task<ActionResult> Delete(Guid id)
    {
        var result = await _service.DeleteAsync(id);
        if (!result)
            return NotFound();
        return NoContent();
    }
}
