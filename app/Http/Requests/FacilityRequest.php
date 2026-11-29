<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class FacilityRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() === true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'type' => ['required', 'string', 'max:50'],
            'description' => ['nullable', 'string', 'max:500'],
            'open_hour' => ['required', 'integer', 'between:0,23'],
            'close_hour' => ['required', 'integer', 'between:1,24', 'gt:open_hour'],
            'is_active' => ['required', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Nama fasilitas wajib diisi.',
            'name.max' => 'Nama fasilitas maksimal 100 karakter.',
            'type.required' => 'Tipe fasilitas wajib diisi.',
            'type.max' => 'Tipe fasilitas maksimal 50 karakter.',
            'description.max' => 'Deskripsi maksimal 500 karakter.',
            'open_hour.required' => 'Jam buka wajib dipilih.',
            'open_hour.between' => 'Jam buka tidak valid.',
            'close_hour.required' => 'Jam tutup wajib dipilih.',
            'close_hour.between' => 'Jam tutup tidak valid.',
            'close_hour.gt' => 'Jam tutup harus setelah jam buka.',
        ];
    }
}
