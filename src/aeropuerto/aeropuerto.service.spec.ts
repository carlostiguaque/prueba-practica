import { Test, TestingModule } from '@nestjs/testing';
import { AeropuertoService } from './aeropuerto.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AeropuertoEntity } from './aeropuerto.entity/aeropuerto.entity';
import { Repository } from 'typeorm';
import { BusinessLogicException } from '../shared/errors/business-errors';

describe('AeropuertoService', () => {
  let service: AeropuertoService;
  let repository: Repository<AeropuertoEntity>;

  const mockAeropuertos: AeropuertoEntity[] = [
    {
      id: '1',
      nombre: 'Aeropuerto El Dorado',
      codigo: 'BOG',
      ciudad: 'Bogotá',
      pais: 'Colombia',
      aerolineas: [],
    },
    {
      id: '2',
      nombre: 'Aeropuerto JFK',
      codigo: 'JFK',
      ciudad: 'New York',
      pais: 'USA',
      aerolineas: [],
    },
  ];

  const mockRepository = {
    find: jest.fn().mockResolvedValue(mockAeropuertos),
    findOne: jest.fn().mockImplementation(({ where: { id } }) => {
      return Promise.resolve(mockAeropuertos.find(a => a.id === id) || null);
    }),
    save: jest.fn().mockImplementation((aeropuerto) => Promise.resolve(aeropuerto)),
    update: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AeropuertoService,
        {
          provide: getRepositoryToken(AeropuertoEntity),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<AeropuertoService>(AeropuertoService);
    repository = module.get<Repository<AeropuertoEntity>>(getRepositoryToken(AeropuertoEntity));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return all aeropuertos', async () => {
    const result = await service.findAll();
    expect(result).toHaveLength(2);
    expect(repository.find).toHaveBeenCalled();
  });

  it('should return one aeropuerto by id', async () => {
    const result = await service.findOne('1');
    expect(result.nombre).toBe('Aeropuerto El Dorado');
  });

  it('should throw error if aeropuerto not found', async () => {
    await expect(service.findOne('999')).rejects.toThrow(BusinessLogicException);
  });

  it('should create a new aeropuerto', async () => {
    const newAeropuerto = {
      id: '3',
      nombre: 'Los Angeles Intl',
      codigo: 'LAX',
      ciudad: 'Los Angeles',
      pais: 'USA',
      aerolineas: [],
    };

    const result = await service.create(newAeropuerto as AeropuertoEntity);
    expect(result.codigo).toBe('LAX');
    expect(repository.save).toHaveBeenCalledWith(newAeropuerto);
  });

  it('should throw error if codigo length is not 3 on create', async () => {
    const badAeropuerto = {
      id: '4',
      nombre: 'Aeropuerto con error',
      codigo: 'LAXX',
      ciudad: 'Some City',
      pais: 'Some Country',
      aerolineas: [],
    };

    await expect(service.create(badAeropuerto as AeropuertoEntity)).rejects.toThrow(BusinessLogicException);
  });

  it('should update an existing aeropuerto', async () => {
    const updatedAeropuerto = {
      id: '1',
      nombre: 'Aeropuerto El Dorado Actualizado',
      codigo: 'BOG',
      ciudad: 'Bogotá',
      pais: 'Colombia',
      aerolineas: [],
    };

    const result = await service.update('1', updatedAeropuerto as AeropuertoEntity);
    expect(repository.update).toHaveBeenCalledWith('1', updatedAeropuerto);
    expect(result.nombre).toBe('Aeropuerto El Dorado');
  });

  it('should throw error if updating with invalid codigo', async () => {
    const badUpdate = {
      id: '1',
      nombre: 'Aeropuerto con error',
      codigo: 'BOGA',
      ciudad: 'Bogotá',
      pais: 'Colombia',
      aerolineas: [],
    };

    await expect(service.update('1', badUpdate as AeropuertoEntity)).rejects.toThrow(BusinessLogicException);
  });

  it('should throw error if aeropuerto not found on update', async () => {
    jest.spyOn(repository, 'findOne').mockResolvedValueOnce(null);

    const updateData = {
      id: '999',
      nombre: 'No Existe',
      codigo: 'XYZ',
      ciudad: 'Unknown',
      pais: 'Nowhere',
      aerolineas: [],
    };

    await expect(service.update('999', updateData as AeropuertoEntity)).rejects.toThrow(BusinessLogicException);
  });

  it('should delete an aeropuerto', async () => {
    await service.remove('1');
    expect(repository.delete).toHaveBeenCalledWith('1');
  });

  it('should throw error if aeropuerto not found on delete', async () => {
    jest.spyOn(repository, 'findOne').mockResolvedValueOnce(null);
    await expect(service.remove('999')).rejects.toThrow(BusinessLogicException);
  });
});
