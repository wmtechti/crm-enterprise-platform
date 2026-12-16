using Crm.Core.DTOs;
using Crm.Infrastructure.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Crm.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ActivitiesController : ControllerBase
{
    private readonly IActivityService _service;

    public ActivitiesController(IActivityService service) => _service = service;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ActivityResponseDto>>> GetAll(
        [FromQuery] bool? completed = null,
        [FromQuery] Guid? dealId = null,
        [FromQuery] Guid? contactId = null)
    {
        var result = await _service.GetAllAsync(completed, dealId, contactId);
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ActivityResponseDto>> GetById(Guid id)
    {
        var activity = await _service.GetByIdAsync(id);
        if (activity == null)
            return NotFound();
        return Ok(activity);
    }

    [HttpPost]
    public async Task<ActionResult<ActivityResponseDto>> Create([FromBody] CreateActivityDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Subject))
            return BadRequest(new { message = "Subject is required" });
        var activity = await _service.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = activity.Id }, activity);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ActivityResponseDto>> Update(Guid id, [FromBody] UpdateActivityDto dto)
    {
        var activity = await _service.UpdateAsync(id, dto);
        if (activity == null)
            return NotFound();
        return Ok(activity);
    }

    [HttpPatch("{id:guid}/toggle")]
    public async Task<ActionResult<ActivityResponseDto>> Toggle(Guid id)
    {
        var activity = await _service.ToggleAsync(id);
        if (activity == null)
            return NotFound();
        return Ok(activity);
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
