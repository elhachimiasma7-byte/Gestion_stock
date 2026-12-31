<?php

namespace App\Dto;

use Symfony\Component\Validator\Constraints as Assert;

final class CategorieInput
{
    public function __construct(
        #[Assert\NotBlank]
        #[Assert\Length(max: 255)]
        public readonly string $nom,

        public readonly ?string $description = null,
    ) {
    }
}