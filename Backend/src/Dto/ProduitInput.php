<?php

namespace App\Dto;

use Symfony\Component\Validator\Constraints as Assert;

final class ProduitInput
{
    public function __construct(
        #[Assert\NotBlank]
        #[Assert\Length(max: 150)]
        public readonly string $nom,

        #[Assert\NotBlank]
        #[Assert\Length(max: 50)]
        public readonly string $reference,

        #[Assert\PositiveOrZero]
        public readonly float $prixAchat,

        #[Assert\PositiveOrZero]
        public readonly float $prixVente,

        #[Assert\PositiveOrZero]
        public readonly int $seuilAlerte,

        #[Assert\Positive]
        public readonly int $categorieId,

        #[Assert\Positive]
        public readonly ?int $fournisseurId = null,
    ) {
    }
}