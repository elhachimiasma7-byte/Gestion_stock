<?php

namespace App\Dto;

use Symfony\Component\Validator\Constraints as Assert;

final class UserInput
{
    public function __construct(
        #[Assert\NotBlank]
        #[Assert\Email]
        #[Assert\Length(max: 180)]
        public readonly string $email,

        #[Assert\NotBlank]
        #[Assert\Length(max: 100)]
        public readonly string $nom,

        // Obligatoire à la création, facultatif à la modification
        #[Assert\Length(min: 8, max: 4096)]
        public readonly ?string $password = null,

        #[Assert\Choice(choices: ['ROLE_USER', 'ROLE_ADMIN'], multiple: true)]
        public readonly array $roles = [],
    ) {
    }
}