using Crm.Core.DTOs;
using Crm.Infrastructure.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Crm.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ContactsController : ControllerBase
{
    private readonly IContactService _service;

    public ContactsController(IContactService service) => _service = service;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ContactResponseDto>>> GetAll(
        [FromQuery] Guid? companyId = null,
        [FromQuery] string? search = null)
    {
        var result = await _service.GetAllAsync(companyId, search);
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ContactResponseDto>> GetById(Guid id)
    {
        var contact = await _service.GetByIdAsync(id);
        if (contact == null)
            return NotFound();
        return Ok(contact);
    }

    [HttpPost]
    public async Task<ActionResult<ContactResponseDto>> Create([FromBody] CreateContactDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Name))
            return BadRequest(new { message = "Name is required" });
        var contact = await _service.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = contact.Id }, contact);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ContactResponseDto>> Update(Guid id, [FromBody] UpdateContactDto dto)
    {
        var contact = await _service.UpdateAsync(id, dto);
        if (contact == null)
            return NotFound();
        return Ok(contact);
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
