<?php

namespace App\Dto;

use Symfony\Component\Validator\Constraints as Assert;

final class FournisseurInput
{
    public function __construct(
        #[Assert\NotBlank]
        #[Assert\Length(max: 150)]
        public readonly string $nom,

        #[Assert\Length(max: 30)]
        public readonly ?string $telephone = null,

        #[Assert\Email]
        #[Assert\Length(max: 150)]
        public readonly ?string $email = null,

        #[Assert\Length(max: 255)]
        public readonly ?string $adresse = null,
    ) {
    }
}