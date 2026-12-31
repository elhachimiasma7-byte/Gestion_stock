<?php

namespace App\Dto;

use Symfony\Component\Validator\Constraints as Assert;

final class MouvementStockInput
{
    public function __construct(
        #[Assert\Positive]
        public readonly int $produitId,

        #[Assert\Choice(['ENTREE', 'SORTIE'])]
        public readonly string $type,

        #[Assert\Positive]
        public readonly int $quantite,

        #[Assert\Length(max: 255)]
        public readonly ?string $motif = null,
    ) {
    }
}